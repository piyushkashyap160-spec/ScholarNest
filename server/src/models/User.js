import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required']
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student'
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi', 'kn'],
      default: 'en'
    },
    profile: {
      gender: { type: String, enum: ['female', 'male', 'other'], default: 'female' },
      category: {
        type: String,
        enum: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
        default: 'General'
      },
      state: { type: String, default: 'Karnataka' },
      age: { type: Number, default: 20 },
      disability: { type: Boolean, default: false },
      disabilityPercent: { type: Number, default: 0 },
      familyIncome: { type: Number, default: 0 },
      education: {
        level: {
          type: String,
          enum: ['10th', '12th', 'bachelors', 'masters', 'phd', 'postdoc'],
          default: 'bachelors'
        },
        stream: {
          type: String,
          enum: ['STEM', 'Medical', 'Commerce', 'Arts', 'Law', 'Management', 'Other'],
          default: 'STEM'
        },
        customStream: { type: String, default: '', trim: true },
        course: { type: String, default: '' },
        university: { type: String, default: '' },
        marksPercent: { type: Number, default: 0 }
      }
    }
  },
  { timestamps: true }
);

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.passwordHash);
};

userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  if (!this.passwordHash.startsWith('$2')) {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  }
  next();
});

export default mongoose.model('User', userSchema);
