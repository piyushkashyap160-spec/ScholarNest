import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');
const scriptPath = path.join(projectRoot, 'ml/scripts/predict_api.py');

const resolvePythonBin = () => {
  if (process.env.PYTHON_BIN) return process.env.PYTHON_BIN;
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || '';
    const candidates = [
      path.join(localAppData, 'Programs/Python/Python312/python.exe'),
      path.join(localAppData, 'Programs/Python/Python311/python.exe'),
      path.join(localAppData, 'Programs/Python/Python313/python.exe')
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
    return 'python';
  }
  return 'python3';
};

/**
 * Runs the single ML model kept in ScholarNest: the scholarship recommender.
 * Eligibility and merit scoring use plain deterministic rules instead of ML.
 */
export const recommendWithML = async (profile) => {
  const payload = {
    age: Number(profile.age || 21),
    category: profile.category || 'General',
    gender: String(profile.gender || 'female').toLowerCase(),
    state: profile.state || 'Karnataka',
    education_level: String(profile.educationLevel || profile.education?.level || 'bachelors').toLowerCase(),
    stream: profile.stream || profile.education?.stream || 'STEM',
    marks_percent: Number(profile.marksPercent ?? profile.education?.marksPercent ?? 75),
    family_income: Number(profile.familyIncome ?? 300000),
    is_pwd: Boolean(profile.disability),
    pwd_percent: Boolean(profile.disability) ? Number(profile.disabilityPercent || 40) : 0
  };

  return new Promise((resolve) => {
    const pythonBin = resolvePythonBin();
    execFile(pythonBin, [scriptPath, JSON.stringify(payload)], { cwd: projectRoot, timeout: 12000 }, (error, stdout, stderr) => {
      if (error) {
        console.warn('[ML Recommender Fallback]:', stderr || error.message);
        return resolve(fallbackRecommend(payload));
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch {
        resolve(fallbackRecommend(payload));
      }
    });
  });
};

const fallbackRecommend = (p) => {
  let code = 'NEED01';
  if (p.is_pwd && p.pwd_percent >= 40 && p.marks_percent >= 50) code = 'PWD01';
  else if (p.gender === 'female' && p.stream === 'STEM' && p.marks_percent >= 65) code = 'WSTEM01';
  else if (['masters', 'phd', 'postdoc'].includes(p.education_level) && p.marks_percent >= 60) code = 'RSCH01';
  else if (p.marks_percent >= 80) code = 'MERIT01';
  else if (['SC', 'ST', 'OBC'].includes(p.category) && p.family_income <= 500000) code = 'AFFIRM01';
  return {
    source: 'rule_fallback',
    recommended_code: code,
    top_recommendations: [{ code, probability: 1.0 }]
  };
};
