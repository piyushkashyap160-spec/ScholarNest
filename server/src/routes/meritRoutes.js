import express from 'express';
import { getMeritList } from '../controllers/meritController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';

const router = express.Router();
router.get('/:schemeId', protect, requireRole('admin'), getMeritList);

export default router;
