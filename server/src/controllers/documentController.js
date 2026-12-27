import fs from 'fs';
import path from 'path';
import Document from '../models/Document.js';
import Application from '../models/Application.js';
import { runOcrCheck } from '../services/ocrService.js';

export const uploadDocument = async (req, res, next) => {
  try {
    const { appId } = req.params;
    const { docKey } = req.body;

    if (!req.file) return res.status(400).json({ success: false, message: 'Please select a file.' });
    if (!docKey) return res.status(400).json({ success: false, message: 'docKey is required.' });

    const application = await Application.findById(appId)
      .populate('schemeId')
      .populate('studentId', 'name profile');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    if (req.user.role === 'student' && String(application.studentId._id) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const fileData = fs.existsSync(req.file.path) ? fs.readFileSync(req.file.path).toString('base64') : '';

    // Run local OCR synchronously so the user sees immediate feedback
    const ocr = await runOcrCheck(
      req.file.path,
      docKey,
      { name: application.studentId.name, ...application.formData },
      application.schemeId
    );

    const existing = await Document.findOne({ applicationId: appId, docKey });
    let doc;
    if (existing) {
      if (existing.storedPath && fs.existsSync(existing.storedPath)) {
        try { fs.unlinkSync(existing.storedPath); } catch {}
      }
      existing.originalName = req.file.originalname;
      existing.storedPath = req.file.path;
      existing.mimeType = req.file.mimetype;
      existing.fileData = fileData;
      existing.ocrStatus = ocr.ocrStatus;
      existing.confidence = ocr.confidence;
      existing.detectedDocType = ocr.detectedDocType;
      existing.ocrExtracted = ocr.ocrExtracted;
      existing.mismatches = ocr.mismatches;
      existing.uploadedAt = new Date();
      doc = await existing.save();
    } else {
      doc = await Document.create({
        applicationId: appId,
        docKey,
        originalName: req.file.originalname,
        storedPath: req.file.path,
        mimeType: req.file.mimetype,
        fileData,
        ocrStatus: ocr.ocrStatus,
        confidence: ocr.confidence,
        detectedDocType: ocr.detectedDocType,
        ocrExtracted: ocr.ocrExtracted,
        mismatches: ocr.mismatches
      });
    }

    let resubmitted = false;
    if (application.status === 'Rejected') {
      application.status = 'Submitted';
      application.reviewedAt = null;
      await application.save();
      resubmitted = true;
    }

    const safeDoc = doc.toObject();
    delete safeDoc.fileData;
    res.status(201).json({ success: true, document: safeDoc, resubmitted });
  } catch (error) {
    next(error);
  }
};

export const serveDocumentFile = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

    // 1. Serve persistent base64 buffer if present
    if (doc.fileData && doc.fileData.length > 0) {
      const buf = Buffer.from(doc.fileData, 'base64');
      res.setHeader('Content-Type', doc.mimeType || 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(doc.originalName || 'document')}"`);
      return res.send(buf);
    }

    // 2. Serve exact physical file only — NEVER fall back to any other file
    if (doc.storedPath && fs.existsSync(doc.storedPath) && !fs.lstatSync(doc.storedPath).isDirectory()) {
      res.setHeader('Content-Type', doc.mimeType || 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(doc.originalName || 'document')}"`);
      return res.sendFile(path.resolve(doc.storedPath));
    }

    return res.status(404).json({ success: false, message: 'File not found' });
  } catch (error) {
    next(error);
  }
};
