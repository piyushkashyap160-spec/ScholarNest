import fs from 'fs';
import Application from '../models/Application.js';
import Scheme from '../models/Scheme.js';
import Document from '../models/Document.js';
import { evaluateSchemeRules } from '../services/rulesEngine.js';
import { calculateMeritScore } from '../services/meritService.js';

export const createApplication = async (req, res, next) => {
  try {
    const { schemeId, formData = {} } = req.body;
    const scheme = await Scheme.findById(schemeId);
    if (!scheme || !scheme.isActive) {
      return res.status(404).json({ success: false, message: 'Active scholarship not found.' });
    }

    const existing = await Application.findOne({
      studentId: req.user._id,
      schemeId,
      status: { $in: ['Submitted', 'Approved'] }
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active application for this scholarship.'
      });
    }

    const stream = formData.stream || req.user.profile?.education?.stream || 'STEM';
    const customStream = stream === 'Other'
      ? String(formData.customStream ?? req.user.profile?.education?.customStream ?? '').trim()
      : '';
    if (stream === 'Other' && !customStream) {
      return res.status(400).json({ success: false, message: 'Please specify your academic stream.' });
    }

    const snapshot = {
      category: formData.category || req.user.profile?.category || 'General',
      gender: formData.gender || req.user.profile?.gender || 'female',
      state: formData.state || req.user.profile?.state || 'Karnataka',
      age: Number(formData.age || req.user.profile?.age || 20),
      educationLevel: formData.educationLevel || req.user.profile?.education?.level || 'bachelors',
      stream,
      customStream,
      course: formData.course || req.user.profile?.education?.course || '',
      university: formData.university || req.user.profile?.education?.university || '',
      marksPercent: Number(formData.marksPercent ?? req.user.profile?.education?.marksPercent ?? 0),
      familyIncome: Number(formData.familyIncome ?? req.user.profile?.familyIncome ?? 0),
      disability: Boolean(formData.disability ?? req.user.profile?.disability ?? false),
      disabilityPercent: Number(formData.disabilityPercent ?? req.user.profile?.disabilityPercent ?? 0),
      statement: formData.statement || ''
    };

    const evalResult = evaluateSchemeRules(scheme, snapshot);
    const { meritScore, meritBreakdown } = calculateMeritScore(snapshot, scheme);
    const applicationNo = await Application.generateApplicationNo(scheme.code);

    const application = await Application.create({
      applicationNo,
      studentId: req.user._id,
      schemeId: scheme._id,
      formData: snapshot,
      status: 'Submitted',
      eligibilityPassed: evalResult.passed,
      eligibilityResults: evalResult.results,
      meritScore,
      meritBreakdown,
      submittedAt: new Date()
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ studentId: req.user._id })
      .populate('schemeId')
      .sort({ createdAt: -1 })
      .lean();

    const appIds = applications.map((a) => a._id);
    const docs = await Document.find({ applicationId: { $in: appIds } }).select('-fileData').lean();
    const docsByApp = {};
    for (const d of docs) {
      const k = String(d.applicationId);
      if (!docsByApp[k]) docsByApp[k] = [];
      docsByApp[k].push(d);
    }

    const enriched = applications.map((a) => ({ ...a, documents: docsByApp[String(a._id)] || [] }));
    res.json({ success: true, applications: enriched });
  } catch (error) {
    next(error);
  }
};

const hasAllRequiredDocs = (app, uploadedDocs = []) => {
  const requiredKeys = (app.schemeId?.requiredDocuments || [])
    .filter((d) => d.required !== false)
    .map((d) => d.key);
  if (requiredKeys.length === 0) return true;
  const uploadedKeys = new Set(uploadedDocs.map((d) => d.docKey));
  return requiredKeys.every((k) => uploadedKeys.has(k));
};

export const getAllApplications = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ['Submitted', 'Approved', 'Rejected'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.schemeId) filter.schemeId = req.query.schemeId;

    const applications = await Application.find(filter)
      .populate('schemeId')
      .populate('studentId', 'name email profile')
      .sort({ createdAt: -1 })
      .lean();

    const appIds = applications.map((a) => a._id);
    const docs = await Document.find({ applicationId: { $in: appIds } }).select('-fileData').lean();
    const docsByApp = {};
    for (const d of docs) {
      const k = String(d.applicationId);
      if (!docsByApp[k]) docsByApp[k] = [];
      docsByApp[k].push(d);
    }

    const enriched = applications
      .map((a) => ({ ...a, documents: docsByApp[String(a._id)] || [] }))
      .filter((a) => hasAllRequiredDocs(a, a.documents));
    res.json({ success: true, applications: enriched });
  } catch (error) {
    next(error);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('schemeId')
      .populate('studentId', 'name email profile')
      .lean();
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    if (req.user.role === 'student' && String(application.studentId._id) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const documents = await Document.find({ applicationId: application._id }).select('-fileData').lean();
    res.json({ success: true, application, documents });
  } catch (error) {
    next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, adminRemark = '' } = req.body;
    if (!['Submitted', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Submitted, Approved, or Rejected.' });
    }

    const existing = await Application.findById(req.params.id).populate('schemeId');
    if (!existing) return res.status(404).json({ success: false, message: 'Application not found.' });

    if (status === 'Approved') {
      const docs = await Document.find({ applicationId: existing._id }).select('docKey').lean();
      if (!hasAllRequiredDocs(existing, docs)) {
        return res.status(400).json({
          success: false,
          message: 'Cannot approve an application until all required documents are uploaded.'
        });
      }
    }

    existing.status = status;
    existing.adminRemark = adminRemark;
    existing.reviewedAt = new Date();
    await existing.save();

    const application = await Application.findById(existing._id)
      .populate('schemeId')
      .populate('studentId', 'name email profile');

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });

    if (req.user.role === 'student' && String(app.studentId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const docs = await Document.find({ applicationId: app._id });
    for (const d of docs) {
      if (d.storedPath && fs.existsSync(d.storedPath)) {
        try { fs.unlinkSync(d.storedPath); } catch {}
      }
    }
    await Document.deleteMany({ applicationId: app._id });
    await Application.findByIdAndDelete(app._id);

    res.json({ success: true, message: 'Application deleted.' });
  } catch (error) {
    next(error);
  }
};
