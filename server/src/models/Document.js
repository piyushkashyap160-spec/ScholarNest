import mongoose from 'mongoose';

const mismatchSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    declared: { type: mongoose.Schema.Types.Mixed },
    extracted: { type: mongoose.Schema.Types.Mixed },
    severity: { type: String, enum: ['warning', 'critical'], default: 'warning' },
    message: { type: String, required: true }
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
    docKey: { type: String, required: true },
    originalName: { type: String, required: true },
    storedPath: { type: String, required: true },
    mimeType: { type: String, default: 'application/pdf' },
    fileData: { type: String, default: '' },
    ocrStatus: { type: String, enum: ['pending', 'done', 'failed'], default: 'done' },
    ocrExtracted: { type: mongoose.Schema.Types.Mixed, default: {} },
    confidence: { type: Number, default: 0 },
    detectedDocType: { type: String, default: 'unknown' },
    mismatches: [mismatchSchema],
    uploadedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
