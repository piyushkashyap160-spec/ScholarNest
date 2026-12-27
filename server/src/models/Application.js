import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    applicationNo: { type: String, required: true, unique: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    schemeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scheme', required: true },
    formData: {
      category: String,
      gender: String,
      state: String,
      age: Number,
      educationLevel: String,
      stream: String,
      customStream: String,
      course: String,
      university: String,
      marksPercent: Number,
      familyIncome: Number,
      disability: Boolean,
      disabilityPercent: Number,
      statement: String
    },
    status: {
      type: String,
      enum: ['Submitted', 'Approved', 'Rejected'],
      default: 'Submitted'
    },
    adminRemark: { type: String, default: '' },
    eligibilityPassed: { type: Boolean, default: false },
    eligibilityResults: [
      {
        field: String,
        operator: String,
        expected: mongoose.Schema.Types.Mixed,
        actual: mongoose.Schema.Types.Mixed,
        passed: Boolean,
        message: String
      }
    ],
    meritScore: { type: Number, default: 0 },
    meritBreakdown: {
      marks: { type: Number, default: 0 },
      incomeNeed: { type: Number, default: 0 },
      diversity: { type: Number, default: 0 },
      disability: { type: Number, default: 0 }
    },
    submittedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

applicationSchema.statics.generateApplicationNo = async function (schemeCode) {
  const year = new Date().getFullYear();
  const prefix = `${schemeCode}/${year}/`;
  const last = await this.findOne({ applicationNo: new RegExp(`^${prefix}`) })
    .sort({ applicationNo: -1 })
    .select('applicationNo')
    .lean();
  const lastSeq = last ? parseInt(last.applicationNo.split('/').pop(), 10) || 0 : 0;
  return `${prefix}${String(lastSeq + 1).padStart(4, '0')}`;
};

export default mongoose.model('Application', applicationSchema);
