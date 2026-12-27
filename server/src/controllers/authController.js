import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Application from '../models/Application.js';
import OtpVerification from '../models/OtpVerification.js';
import { sendOtpEmail } from '../services/emailService.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const OTP_TTL_MS = 10 * 60 * 1000;
const VERIFIED_TTL_MS = 15 * 60 * 1000;
const RESEND_COOLDOWN_MS = 45 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'scholarnest_dev_secret_key_change_in_prod', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });

const sanitize = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  preferredLanguage: user.preferredLanguage,
  profile: user.profile
});

export const sendOtp = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const lang = ['en', 'hi', 'kn'].includes(req.body.lang) ? req.body.lang : 'en';

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const existingOtp = await OtpVerification.findOne({ email });
    if (existingOtp && Date.now() - new Date(existingOtp.lastSentAt).getTime() < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - new Date(existingOtp.lastSentAt).getTime())) / 1000);
      return res.status(429).json({ success: false, message: `Please wait ${waitSec}s before requesting another OTP.` });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const codeHash = await bcrypt.hash(otp, 10);

    await sendOtpEmail({ to: email, otp, lang });

    await OtpVerification.findOneAndUpdate(
      { email },
      {
        email,
        codeHash,
        attempts: 0,
        lastSentAt: new Date(),
        verified: false,
        verificationTokenHash: '',
        expiresAt: new Date(Date.now() + OTP_TTL_MS)
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, message: 'OTP sent to your email address.', expiresInSeconds: OTP_TTL_MS / 1000, cooldownSeconds: RESEND_COOLDOWN_MS / 1000 });
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const otp = String(req.body.otp || '').trim();

    if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ success: false, message: 'Enter a valid email and 6-digit OTP.' });
    }

    const record = await OtpVerification.findOne({ email });
    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({ success: false, message: 'Too many invalid attempts. Please request a new OTP.' });
    }

    const isMatch = await bcrypt.compare(otp, record.codeHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please check and try again.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    record.verified = true;
    record.verificationTokenHash = await bcrypt.hash(verificationToken, 10);
    record.expiresAt = new Date(Date.now() + VERIFIED_TTL_MS);
    await record.save();

    res.json({ success: true, verificationToken, message: 'Email verified successfully.' });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, verificationToken, preferredLanguage = 'en', profile = {} } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();
    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    if (!EMAIL_RE.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    if (!verificationToken) {
      return res.status(400).json({ success: false, message: 'Please verify your email with OTP before registering.' });
    }

    const otpRecord = await OtpVerification.findOne({ email: normalizedEmail, verified: true });
    if (
      !otpRecord ||
      otpRecord.expiresAt.getTime() < Date.now() ||
      !otpRecord.verificationTokenHash ||
      !(await bcrypt.compare(String(verificationToken), otpRecord.verificationTokenHash))
    ) {
      return res.status(400).json({ success: false, message: 'Email verification expired or invalid. Please verify OTP again.' });
    }

    const stream = profile.education?.stream || 'STEM';
    const customStream = stream === 'Other' ? String(profile.education?.customStream || '').trim() : '';
    if (stream === 'Other' && !customStream) {
      return res.status(400).json({ success: false, message: 'Please specify your academic stream.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: password,
      role: 'student',
      preferredLanguage: ['en', 'hi', 'kn'].includes(preferredLanguage) ? preferredLanguage : 'en',
      profile: {
        gender: profile.gender || 'female',
        category: profile.category || 'General',
        state: profile.state || 'Karnataka',
        age: Number(profile.age || 20),
        disability: Boolean(profile.disability),
        disabilityPercent: profile.disability ? Number(profile.disabilityPercent || 40) : 0,
        familyIncome: Number(profile.familyIncome || 0),
        education: {
          level: profile.education?.level || 'bachelors',
          stream,
          customStream,
          course: profile.education?.course || '',
          university: profile.education?.university || '',
          marksPercent: Number(profile.education?.marksPercent || 0)
        }
      }
    });

    await OtpVerification.deleteOne({ _id: otpRecord._id });

    res.status(201).json({
      success: true,
      token: signToken(user._id),
      user: sanitize(user)
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    res.json({
      success: true,
      token: signToken(user._id),
      user: sanitize(user)
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = (req, res) => {
  res.json({ success: true, user: sanitize(req.user) });
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const { name, preferredLanguage, profile } = req.body;
    if (name) user.name = name.trim();
    if (preferredLanguage && ['en', 'hi', 'kn'].includes(preferredLanguage)) {
      user.preferredLanguage = preferredLanguage;
    }
    if (profile) {
      const current = user.profile?.toObject ? user.profile.toObject() : {};
      const nextEdu = {
        ...(current.education || {}),
        ...(profile.education || {})
      };
      if (nextEdu.stream === 'Other') {
        nextEdu.customStream = String(nextEdu.customStream || '').trim();
        if (!nextEdu.customStream) {
          return res.status(400).json({ success: false, message: 'Please specify your academic stream.' });
        }
      } else {
        nextEdu.customStream = '';
      }
      user.profile = {
        ...current,
        ...profile,
        education: nextEdu
      };
    }

    await user.save();
    res.json({ success: true, user: sanitize(user) });
  } catch (error) {
    next(error);
  }
};

export const listStudents = async (req, res, next) => {
  try {
    const users = await User.find({ role: 'student' })
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();

    const userIds = users.map((u) => u._id);
    const counts = await Application.aggregate([
      { $match: { studentId: { $in: userIds } } },
      { $group: { _id: '$studentId', count: { $sum: 1 } } }
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

    const students = users.map((u) => ({
      ...u,
      applicationCount: countMap[String(u._id)] || 0
    }));

    res.json({ success: true, count: students.length, students });
  } catch (error) {
    next(error);
  }
};
