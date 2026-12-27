import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Scheme from '../models/Scheme.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';
import { evaluateSchemeRules } from '../services/rulesEngine.js';
import { calculateMeritScore } from '../services/meritService.js';
import { generateAllSampleDocs } from './generateSampleDocs.js';

dotenv.config();

const ALL_CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];
const CLOSE_DATE = new Date('2027-06-30');

const SCHEMES = [
  {
    code: 'MERIT01',
    name: 'Merit Excellence Scholarship',
    description: 'Rewards high-achieving undergraduate and postgraduate students across all streams and categories based on academic excellence.',
    level: 'bachelors',
    schemeType: 'Merit Scholarship',
    category: 'All Categories',
    eligibleCategories: ALL_CATEGORIES,
    requiresCategoryCert: false,
    requiresDisabilityCert: false,
    stipendAmountPerYear: 75000,
    totalSeats: 150,
    closeDate: CLOSE_DATE,
    isActive: true,
    requiredDocuments: [
      { key: 'marksheet', label: 'Latest Academic Marksheet', acceptedTypes: ['pdf', 'jpg', 'png'], required: true },
      { key: 'college_id', label: 'College / University ID Card', acceptedTypes: ['pdf', 'jpg', 'png'], required: false }
    ],
    eligibilityRules: [
      { field: 'marksPercent', operator: 'gte', value: 80, message: 'Minimum 80% academic marks required' },
      { field: 'educationLevel', operator: 'in', value: ['12th', 'bachelors', 'masters'], message: 'Must be pursuing 12th, Bachelors, or Masters' }
    ],
    meritWeights: { marks: 70, incomeNeed: 10, diversity: 10, disability: 10 }
  },
  {
    code: 'NEED01',
    name: 'Need-Based Support Grant',
    description: 'Financial assistance for tuition, books, and hostel costs for students from low-income families across every category and stream.',
    level: 'all',
    schemeType: 'Need-Based Grant',
    category: 'All Categories',
    eligibleCategories: ALL_CATEGORIES,
    requiresCategoryCert: false,
    requiresDisabilityCert: false,
    stipendAmountPerYear: 60000,
    totalSeats: 200,
    closeDate: CLOSE_DATE,
    isActive: true,
    requiredDocuments: [
      { key: 'income_certificate', label: 'Annual Family Income Certificate', acceptedTypes: ['pdf', 'jpg', 'png'], required: true },
      { key: 'marksheet', label: 'Latest Academic Marksheet', acceptedTypes: ['pdf', 'jpg', 'png'], required: true }
    ],
    eligibilityRules: [
      { field: 'familyIncome', operator: 'lte', value: 300000, message: 'Annual family income must not exceed Rs. 3,00,000' },
      { field: 'marksPercent', operator: 'gte', value: 55, message: 'Minimum 55% academic marks required' }
    ],
    meritWeights: { marks: 35, incomeNeed: 45, diversity: 10, disability: 10 }
  },
  {
    code: 'WSTEM01',
    name: 'Women in STEM Scholarship',
    description: 'Empowers female scholars pursuing Science, Technology, Engineering, and Mathematics degrees with tuition support and lab grants.',
    level: 'bachelors',
    schemeType: 'Inclusion Scholarship',
    category: 'All Categories (Women)',
    eligibleCategories: ALL_CATEGORIES,
    requiresCategoryCert: false,
    requiresDisabilityCert: false,
    stipendAmountPerYear: 90000,
    totalSeats: 100,
    closeDate: CLOSE_DATE,
    isActive: true,
    requiredDocuments: [
      { key: 'marksheet', label: 'Latest Academic Marksheet', acceptedTypes: ['pdf', 'jpg', 'png'], required: true },
      { key: 'college_id', label: 'College / Enrolment ID Card', acceptedTypes: ['pdf', 'jpg', 'png'], required: false }
    ],
    eligibilityRules: [
      { field: 'gender', operator: 'equals', value: 'female', message: 'Open to female applicants only' },
      { field: 'stream', operator: 'equals', value: 'STEM', message: 'Must be enrolled in a STEM stream' },
      { field: 'marksPercent', operator: 'gte', value: 65, message: 'Minimum 65% academic marks required' }
    ],
    meritWeights: { marks: 55, incomeNeed: 25, diversity: 10, disability: 10 }
  },
  {
    code: 'AFFIRM01',
    name: 'SC/ST/OBC Support Scholarship',
    description: 'Dedicated support for SC, ST, and OBC students to cover tuition and study materials. Requires a valid category certificate.',
    level: 'all',
    schemeType: 'Inclusion Scholarship',
    category: 'SC / ST / OBC',
    eligibleCategories: ['SC', 'ST', 'OBC'],
    requiresCategoryCert: true,
    requiresDisabilityCert: false,
    stipendAmountPerYear: 70000,
    totalSeats: 150,
    closeDate: CLOSE_DATE,
    isActive: true,
    requiredDocuments: [
      { key: 'caste_certificate', label: 'Category Certificate (SC/ST/OBC)', acceptedTypes: ['pdf', 'jpg', 'png'], required: true },
      { key: 'income_certificate', label: 'Annual Family Income Certificate', acceptedTypes: ['pdf', 'jpg', 'png'], required: true },
      { key: 'marksheet', label: 'Latest Academic Marksheet', acceptedTypes: ['pdf', 'jpg', 'png'], required: true }
    ],
    eligibilityRules: [
      { field: 'category', operator: 'in', value: ['SC', 'ST', 'OBC'], message: 'Applicant must belong to SC, ST, or OBC category' },
      { field: 'familyIncome', operator: 'lte', value: 500000, message: 'Annual family income must not exceed Rs. 5,00,000' },
      { field: 'marksPercent', operator: 'gte', value: 50, message: 'Minimum 50% academic marks required' }
    ],
    meritWeights: { marks: 45, incomeNeed: 35, diversity: 10, disability: 10 }
  },
  {
    code: 'PWD01',
    name: 'Disability Support Scholarship',
    description: 'Supports students with benchmark disabilities (40% or above) through annual grants and assistive technology allowances.',
    level: 'all',
    schemeType: 'Inclusion Scholarship',
    category: 'Students with Disabilities',
    eligibleCategories: ALL_CATEGORIES,
    requiresCategoryCert: false,
    requiresDisabilityCert: true,
    stipendAmountPerYear: 85000,
    totalSeats: 80,
    closeDate: CLOSE_DATE,
    isActive: true,
    requiredDocuments: [
      { key: 'disability_certificate', label: 'Disability / UDID Certificate (40%+)', acceptedTypes: ['pdf', 'jpg', 'png'], required: true },
      { key: 'marksheet', label: 'Latest Academic Marksheet', acceptedTypes: ['pdf', 'jpg', 'png'], required: true }
    ],
    eligibilityRules: [
      { field: 'disability', operator: 'equals', value: true, message: 'Must declare a disability' },
      { field: 'disabilityPercent', operator: 'gte', value: 40, message: 'Benchmark disability of 40% or higher required' },
      { field: 'marksPercent', operator: 'gte', value: 50, message: 'Minimum 50% academic marks required' }
    ],
    meritWeights: { marks: 45, incomeNeed: 25, diversity: 10, disability: 20 }
  },
  {
    code: 'RSCH01',
    name: 'Research Fellowship',
    description: 'Supports postgraduate, doctoral, and postdoctoral researchers across disciplines with a monthly stipend and research grant.',
    level: 'phd',
    schemeType: 'Research Fellowship',
    category: 'All Categories (Research)',
    eligibleCategories: ALL_CATEGORIES,
    requiresCategoryCert: false,
    requiresDisabilityCert: false,
    stipendAmountPerYear: 240000,
    totalSeats: 60,
    closeDate: CLOSE_DATE,
    isActive: true,
    requiredDocuments: [
      { key: 'offer_letter', label: 'University Admission / Research Offer Letter', acceptedTypes: ['pdf', 'jpg', 'png'], required: true },
      { key: 'marksheet', label: 'Qualifying Degree Marksheet', acceptedTypes: ['pdf', 'jpg', 'png'], required: true }
    ],
    eligibilityRules: [
      { field: 'educationLevel', operator: 'in', value: ['masters', 'phd', 'postdoc'], message: 'Must be at Masters, Ph.D., or Postdoc level' },
      { field: 'marksPercent', operator: 'gte', value: 60, message: 'Minimum 60% marks in qualifying degree required' }
    ],
    meritWeights: { marks: 60, incomeNeed: 20, diversity: 10, disability: 10 }
  }
];

const seed = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/scholarnest';
  await mongoose.connect(uri);

  // Drop stale collections left from the earlier complex version
  const db = mongoose.connection.db;
  const oldCols = ['auditlogs', 'deficiencies', 'disbursements', 'notifications', 'verificationlogs'];
  const existingCols = (await db.listCollections().toArray()).map((c) => c.name);
  for (const name of oldCols) {
    if (existingCols.includes(name)) await db.dropCollection(name);
  }

  const sampleFiles = generateAllSampleDocs();

  await Promise.all([User.deleteMany({}), Scheme.deleteMany({}), Application.deleteMany({}), Document.deleteMany({})]);

  const schemes = await Scheme.insertMany(SCHEMES);
  const byCode = Object.fromEntries(schemes.map((s) => [s.code, s]));

  const adminHash = await bcrypt.hash('Admin@123', 10);
  const studentHash = await bcrypt.hash('Student@123', 10);

  await User.create({
    name: 'Dr. Kavita Menon',
    email: 'admin@example.com',
    passwordHash: adminHash,
    role: 'admin',
    preferredLanguage: 'en',
    profile: { gender: 'female', category: 'General', state: 'Karnataka', age: 42 }
  });

  const studentsData = [
    {
      name: 'Ananya Sharma', email: 'ananya.sharma@example.com', lang: 'en',
      profile: { gender: 'female', category: 'General', state: 'Karnataka', age: 20, disability: false, disabilityPercent: 0, familyIncome: 450000, education: { level: 'bachelors', stream: 'STEM', course: 'B.Tech CS', university: 'Sample Institute of Technology', marksPercent: 89.4 } }
    },
    {
      name: 'Rohan Verma', email: 'rohan.verma@example.com', lang: 'hi',
      profile: { gender: 'male', category: 'EWS', state: 'Madhya Pradesh', age: 21, disability: false, disabilityPercent: 0, familyIncome: 210000, education: { level: 'bachelors', stream: 'Commerce', course: 'B.Com Hons', university: 'Sample Commerce College', marksPercent: 74.2 } }
    },
    {
      name: 'Priya Nair', email: 'priya.nair@example.com', lang: 'en',
      profile: { gender: 'female', category: 'OBC', state: 'Kerala', age: 20, disability: false, disabilityPercent: 0, familyIncome: 320000, education: { level: 'bachelors', stream: 'Medical', course: 'B.Sc Nursing', university: 'Sample National University', marksPercent: 78.5 } }
    },
    {
      name: 'Arjun Kulkarni', email: 'arjun.kulkarni@example.com', lang: 'kn',
      profile: { gender: 'male', category: 'General', state: 'Karnataka', age: 21, disability: true, disabilityPercent: 55, familyIncome: 420000, education: { level: 'bachelors', stream: 'STEM', course: 'B.E. ECE', university: 'Sample Engineering University', marksPercent: 71.0 } }
    },
    {
      name: 'Meera Iyer', email: 'meera.iyer@example.com', lang: 'en',
      profile: { gender: 'female', category: 'General', state: 'Tamil Nadu', age: 25, disability: false, disabilityPercent: 0, familyIncome: 680000, education: { level: 'phd', stream: 'STEM', course: 'Ph.D. Data Science', university: 'Sample Research University', marksPercent: 86.0 } }
    },
    {
      name: 'Farhan Khan', email: 'farhan.khan@example.com', lang: 'hi',
      profile: { gender: 'male', category: 'Minority', state: 'Telangana', age: 20, disability: false, disabilityPercent: 0, familyIncome: 250000, education: { level: 'bachelors', stream: 'Arts', course: 'B.A. Economics', university: 'Sample Arts College', marksPercent: 82.0 } }
    },
    {
      name: 'Deepak Das', email: 'deepak.das@example.com', lang: 'en',
      profile: { gender: 'male', category: 'SC', state: 'West Bengal', age: 21, disability: false, disabilityPercent: 0, familyIncome: 290000, education: { level: 'bachelors', stream: 'Law', course: 'B.A. LL.B', university: 'Sample Law School', marksPercent: 72.5 } }
    },
    {
      name: 'Kavya Murmu', email: 'kavya.murmu@example.com', lang: 'en',
      profile: { gender: 'female', category: 'ST', state: 'Odisha', age: 22, disability: false, disabilityPercent: 0, familyIncome: 220000, education: { level: 'masters', stream: 'STEM', course: 'M.Sc. Biotech', university: 'Sample Science University', marksPercent: 84.5 } }
    },
    {
      name: 'Vikram Rao', email: 'vikram.rao@example.com', lang: 'kn',
      profile: { gender: 'male', category: 'EWS', state: 'Karnataka', age: 20, disability: false, disabilityPercent: 0, familyIncome: 240000, education: { level: 'bachelors', stream: 'Management', course: 'BBA Finance', university: 'Sample Management Institute', marksPercent: 69.0 } }
    }
  ];

  const students = {};
  for (const s of studentsData) {
    const u = await User.create({
      name: s.name,
      email: s.email,
      passwordHash: studentHash,
      role: 'student',
      preferredLanguage: s.lang,
      profile: s.profile
    });
    students[s.email] = u;
  }

  const createApp = async (email, code, status, remark, docSpecs = []) => {
    const student = students[email];
    const scheme = byCode[code];
    const p = student.profile;
    const formData = {
      category: p.category,
      gender: p.gender,
      state: p.state,
      age: p.age,
      educationLevel: p.education.level,
      stream: p.education.stream,
      course: p.education.course,
      university: p.education.university,
      marksPercent: p.education.marksPercent,
      familyIncome: p.familyIncome,
      disability: p.disability,
      disabilityPercent: p.disabilityPercent,
      statement: `Applying for ${scheme.name} for academic year 2026-27.`
    };
    const ev = evaluateSchemeRules(scheme, formData);
    const merit = calculateMeritScore(formData, scheme);
    const applicationNo = await Application.generateApplicationNo(scheme.code);

    const app = await Application.create({
      applicationNo,
      studentId: student._id,
      schemeId: scheme._id,
      formData,
      status,
      adminRemark: remark,
      eligibilityPassed: ev.passed,
      eligibilityResults: ev.results,
      meritScore: merit.meritScore,
      meritBreakdown: merit.meritBreakdown,
      submittedAt: new Date(),
      reviewedAt: status === 'Submitted' ? null : new Date()
    });

    for (const ds of docSpecs) {
      const f = sampleFiles[ds.file];
      await Document.create({
        applicationId: app._id,
        docKey: ds.key,
        originalName: ds.file,
        storedPath: f.filePath,
        mimeType: 'application/pdf',
        fileData: f.buffer.toString('base64'),
        ocrStatus: 'done',
        confidence: ds.confidence ?? 94,
        detectedDocType: ds.key,
        ocrExtracted: ds.extracted || {},
        mismatches: ds.mismatches || []
      });
    }
  };

  await createApp('ananya.sharma@example.com', 'WSTEM01', 'Approved', 'Strong STEM academic record verified.', [
    { key: 'marksheet', file: 'SAMPLE_marksheet_ananya.pdf', extracted: { percentage: 89.4, holder_name: 'Ananya Sharma' } }
  ]);
  await createApp('kavya.murmu@example.com', 'WSTEM01', 'Submitted', '', [
    { key: 'marksheet', file: 'SAMPLE_marksheet_ananya.pdf', extracted: { percentage: 84.5, holder_name: 'Kavya Murmu' } }
  ]);
  await createApp('rohan.verma@example.com', 'NEED01', 'Submitted', '', [
    { key: 'income_certificate', file: 'SAMPLE_income_cert_rohan.pdf', extracted: { annual_income: 210000, holder_name: 'Rohan Verma' } },
    { key: 'marksheet', file: 'SAMPLE_marksheet_rohan.pdf', extracted: { percentage: 74.2, holder_name: 'Rohan Verma' } }
  ]);
  await createApp('vikram.rao@example.com', 'NEED01', 'Rejected', 'Income certificate shows ₹5,80,000 which exceeds the ₹3,00,000 limit.', [
    {
      key: 'income_certificate',
      file: 'SAMPLE_mismatched_income.pdf',
      extracted: { annual_income: 580000, holder_name: 'Vikram Rao' },
      mismatches: [{ field: 'familyIncome', declared: '₹2,40,000', extracted: '₹5,80,000', severity: 'critical', message: 'Income mismatch: declared ₹2,40,000 vs document ₹5,80,000.' }]
    }
  ]);
  await createApp('priya.nair@example.com', 'AFFIRM01', 'Submitted', '', [
    { key: 'caste_certificate', file: 'SAMPLE_category_cert_priya.pdf', extracted: { category: 'OBC', holder_name: 'Priya Nair' } },
    { key: 'income_certificate', file: 'SAMPLE_income_cert_priya.pdf', extracted: { annual_income: 320000, holder_name: 'Priya Nair' } },
    { key: 'marksheet', file: 'SAMPLE_marksheet_priya.pdf', extracted: { percentage: 78.5, holder_name: 'Priya Nair' } }
  ]);
  await createApp('arjun.kulkarni@example.com', 'PWD01', 'Approved', '55% benchmark disability certificate verified.', [
    { key: 'disability_certificate', file: 'SAMPLE_disability_cert_arjun.pdf', extracted: { disability_percent: 55, holder_name: 'Arjun Kulkarni' } },
    { key: 'marksheet', file: 'SAMPLE_marksheet_arjun.pdf', extracted: { percentage: 71.0, holder_name: 'Arjun Kulkarni' } }
  ]);
  await createApp('meera.iyer@example.com', 'RSCH01', 'Submitted', '', [
    { key: 'offer_letter', file: 'SAMPLE_offer_letter_meera.pdf', extracted: { holder_name: 'Meera Iyer' } },
    { key: 'marksheet', file: 'SAMPLE_marksheet_meera.pdf', extracted: { percentage: 86.0, holder_name: 'Meera Iyer' } }
  ]);
  await createApp('farhan.khan@example.com', 'MERIT01', 'Approved', '82.0% marks verified.', [
    { key: 'marksheet', file: 'SAMPLE_marksheet_farhan.pdf', extracted: { percentage: 82.0, holder_name: 'Farhan Khan' } }
  ]);
  await createApp('deepak.das@example.com', 'AFFIRM01', 'Submitted', '', []);

  console.log('Seeded ScholarNest (simplified): 4 models, 6 schemes, 1 admin + 9 students, 9 applications.');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('[Seed Error]:', err);
  process.exit(1);
});
