import express from 'express';
import { sendOtp, verifyOtp, register, login, getMe, updateProfile, listStudents } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';

const router = express.Router();
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/students', protect, requireRole('admin'), listStudents);

export default router;
