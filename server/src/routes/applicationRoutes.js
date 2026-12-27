import express from 'express';
import {
  createApplication,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';

const router = express.Router();
router.post('/', protect, requireRole('student', 'admin'), createApplication);
router.get('/mine', protect, requireRole('student', 'admin'), getMyApplications);
router.get('/', protect, requireRole('admin'), getAllApplications);
router.get('/:id', protect, getApplicationById);
router.patch('/:id/status', protect, requireRole('admin'), updateApplicationStatus);
router.delete('/:id', protect, deleteApplication);

export default router;
