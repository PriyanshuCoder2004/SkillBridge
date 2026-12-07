import { Router } from 'express';
import { AcademicianController } from './academician.controller.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

router.get('/profile', authenticateJWT, requireRole(['ACADEMICIAN', 'COLLEGE_ADMIN']), AcademicianController.getProfile);
router.put('/profile', authenticateJWT, requireRole(['ACADEMICIAN']), AcademicianController.updateProfile);

router.get('/milestones', authenticateJWT, requireRole(['ACADEMICIAN', 'COLLEGE_ADMIN', 'STUDENT']), AcademicianController.listMilestones);
router.post('/milestones', authenticateJWT, requireRole(['STUDENT', 'ACADEMICIAN', 'COLLEGE_ADMIN']), AcademicianController.createMilestone);
router.patch('/milestones/:id', authenticateJWT, requireRole(['ACADEMICIAN', 'COLLEGE_ADMIN']), AcademicianController.updateMilestone);

router.get('/mentorship', authenticateJWT, requireRole(['ACADEMICIAN', 'COLLEGE_ADMIN', 'STUDENT']), AcademicianController.listMentorshipLogs);
router.post('/mentorship', authenticateJWT, requireRole(['ACADEMICIAN', 'COLLEGE_ADMIN']), AcademicianController.createMentorshipLog);

router.get('/inquiries', authenticateJWT, requireRole(['ACADEMICIAN', 'COLLEGE_ADMIN', 'STUDENT']), AcademicianController.listInquiries);
router.patch('/inquiries/:id', authenticateJWT, requireRole(['ACADEMICIAN', 'COLLEGE_ADMIN']), AcademicianController.updateInquiry);

export default router;
