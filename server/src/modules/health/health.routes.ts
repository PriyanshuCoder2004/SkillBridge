import { Router } from 'express';
import { HealthController } from './health.controller.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

// Public liveness & aggregate platform metrics
router.get('/', HealthController.getPublicHealth);
router.get('/stats', HealthController.getPublicStats);

// Protected admin diagnostic probe
router.get('/diagnostic', authenticateJWT, requireRole(['COLLEGE_ADMIN']), HealthController.getDiagnosticHealth);

export default router;
