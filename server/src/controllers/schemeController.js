import Scheme from '../models/Scheme.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';

export const getSchemes = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.active === 'true') filter.isActive = true;
    const schemes = await Scheme.find(filter).sort({ createdAt: 1 });
    res.json({ success: true, count: schemes.length, schemes });
  } catch (error) {
    next(error);
  }
};

export const getSchemeById = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) return res.status(404).json({ success: false, message: 'Scholarship not found.' });
    res.json({ success: true, scheme });
  } catch (error) {
    next(error);
  }
};

export const createScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.create(req.body);
    res.status(201).json({ success: true, scheme });
  } catch (error) {
    next(error);
  }
};

export const updateScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!scheme) return res.status(404).json({ success: false, message: 'Scholarship not found.' });
    res.json({ success: true, scheme });
  } catch (error) {
    next(error);
  }
};

export const deleteScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) return res.status(404).json({ success: false, message: 'Scholarship not found.' });

    const apps = await Application.find({ schemeId: scheme._id }).select('_id');
    const appIds = apps.map((a) => a._id);
    await Document.deleteMany({ applicationId: { $in: appIds } });
    await Application.deleteMany({ schemeId: scheme._id });
    await Scheme.findByIdAndDelete(scheme._id);

    res.json({ success: true, message: 'Scholarship deleted.' });
  } catch (error) {
    next(error);
  }
};
