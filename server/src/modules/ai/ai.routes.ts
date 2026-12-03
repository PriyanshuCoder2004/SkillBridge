import { Router } from 'express';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import { AIController } from './ai.controller.js';

const router = Router();

// Student AI Features
router.post(
  '/career-chat',
  authenticateJWT,
  requireRole(['STUDENT']),
  AIController.chatCareerAssistant
);

router.post(
  '/skill-gap-analysis',
  authenticateJWT,
  requireRole(['STUDENT']),
  AIController.explainSkillGap
);

router.get(
  '/roadmap-guidance',
  authenticateJWT,
  requireRole(['STUDENT']),
  AIController.getRoadmapGuidance
);

// College Admin Features (Human-in-the-Loop Question Drafting)
router.post(
  '/draft-question',
  authenticateJWT,
  requireRole(['COLLEGE_ADMIN', 'ACADEMICIAN', 'STUDENT']),
  AIController.draftQuestion
);

router.get(
  '/pending-questions',
  authenticateJWT,
  requireRole(['COLLEGE_ADMIN', 'ACADEMICIAN', 'STUDENT']),
  AIController.getPendingQuestions
);

router.patch(
  '/questions/:id/review',
  authenticateJWT,
  requireRole(['COLLEGE_ADMIN', 'ACADEMICIAN', 'STUDENT']),
  AIController.reviewQuestion
);

export const aiRoutes = router;
