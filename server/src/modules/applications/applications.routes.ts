import { Router } from 'express';
import { ApplicationsController } from './applications.controller.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

// Student Application Actions
router.post('/', authenticateJWT, requireRole(['STUDENT']), ApplicationsController.submitApplication);
router.get('/my', authenticateJWT, requireRole(['STUDENT']), ApplicationsController.listMyApplications);
router.post('/:id/withdraw', authenticateJWT, requireRole(['STUDENT']), ApplicationsController.withdrawApplication);

// Company & Recruiter Actions
router.patch('/:id/status', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), ApplicationsController.updateApplicationStatus);
router.post('/:id/interview', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), ApplicationsController.scheduleInterview);

export default router;
