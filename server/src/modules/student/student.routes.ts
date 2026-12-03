import { Router } from 'express';
import { StudentController } from './student.controller.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

router.use(authenticateJWT);

// Institutional Cohort Sync endpoint - accessible by Admin, Academician, and Student
router.get('/cohort', requireRole(['STUDENT', 'ACADEMICIAN', 'COLLEGE_ADMIN']), StudentController.getCohortStudents);

// Student-specific personal routes
router.use(requireRole(['STUDENT']));

router.get('/profile', StudentController.getProfile);
router.put('/profile', StudentController.updateProfile);
router.get('/readiness', StudentController.getReadiness);
router.get('/roadmap', StudentController.getLearningRoadmap);
router.post('/roadmap/progress', StudentController.updateLearningProgress);

export default router;
