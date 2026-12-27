import express from 'express';
import { checkEligibility, recommendScholarships } from '../controllers/eligibilityController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.post('/check', checkEligibility);
router.post('/recommend', recommendScholarships);
router.get('/recommend', protect, recommendScholarships);

export default router;
