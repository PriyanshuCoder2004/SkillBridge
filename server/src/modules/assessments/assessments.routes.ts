import { Router } from 'express';
import { AssessmentsController } from './assessments.controller.js';
import { authenticateJWT, optionalAuthenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

router.get('/', optionalAuthenticateJWT, AssessmentsController.listAssessments);
router.get('/:id', optionalAuthenticateJWT, AssessmentsController.getAssessment);
router.post('/:id/start', authenticateJWT, requireRole(['STUDENT']), AssessmentsController.startAssessment);
router.post('/attempts/:attemptId/submit', authenticateJWT, requireRole(['STUDENT']), AssessmentsController.submitAssessment);
router.get('/attempts/:attemptId/results', authenticateJWT, AssessmentsController.getAttemptResults);

export default router;
