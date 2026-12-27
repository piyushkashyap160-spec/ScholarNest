import mongoose from 'mongoose';

const requiredDocumentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    acceptedTypes: { type: [String], default: ['pdf', 'jpg', 'png'] },
    required: { type: Boolean, default: true }
  },
  { _id: false }
);

const eligibilityRuleSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    operator: {
      type: String,
      enum: ['equals', 'notEquals', 'gt', 'gte', 'lt', 'lte', 'in', 'notIn'],
      required: true
    },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    message: { type: String, required: true }
  },
  { _id: false }
);

const schemeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    level: {
      type: String,
      enum: ['10th', '12th', 'bachelors', 'masters', 'phd', 'postdoc', 'all'],
      default: 'all'
    },
    schemeType: {
      type: String,
      enum: ['Merit Scholarship', 'Need-Based Grant', 'Inclusion Scholarship', 'Research Fellowship'],
      default: 'Merit Scholarship'
    },
    category: { type: String, default: 'All Categories' },
    eligibleCategories: {
      type: [String],
      enum: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
      default: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority']
    },
    requiresCategoryCert: { type: Boolean, default: false },
    requiresDisabilityCert: { type: Boolean, default: false },
    stipendAmountPerYear: { type: Number, default: 60000 },
    totalSeats: { type: Number, default: 100 },
    closeDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    requiredDocuments: [requiredDocumentSchema],
    eligibilityRules: [eligibilityRuleSchema],
    meritWeights: {
      marks: { type: Number, default: 50 },
      incomeNeed: { type: Number, default: 30 },
      diversity: { type: Number, default: 10 },
      disability: { type: Number, default: 10 }
    }
  },
  { timestamps: true }
);

export default mongoose.model('Scheme', schemeSchema);
