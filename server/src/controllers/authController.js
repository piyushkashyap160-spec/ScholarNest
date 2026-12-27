import jwt from 'jsonwebtoken';
import User from '../models/User.js';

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

export const register = async (req, res, next) => {
  try {
    const { name, email, password, preferredLanguage = 'en', profile = {} } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const stream = profile.education?.stream || 'STEM';
    const customStream = stream === 'Other' ? String(profile.education?.customStream || '').trim() : '';
    if (stream === 'Other' && !customStream) {
      return res.status(400).json({ success: false, message: 'Please specify your academic stream.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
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
