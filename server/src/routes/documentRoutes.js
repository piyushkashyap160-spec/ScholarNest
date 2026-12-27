import express from 'express';
import { uploadDocument, serveDocumentFile } from '../controllers/documentController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();
router.post('/upload/:appId', protect, upload.single('file'), uploadDocument);
router.get('/:id/file', serveDocumentFile);

export default router;
