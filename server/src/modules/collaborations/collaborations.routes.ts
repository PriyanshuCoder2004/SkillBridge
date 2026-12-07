import { Router } from 'express';
import { CollaborationsController } from './collaborations.controller.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

router.get('/', authenticateJWT, CollaborationsController.listAll);
router.post('/', authenticateJWT, requireRole(['COLLEGE_ADMIN', 'COMPANY']), CollaborationsController.createProgram);
router.patch('/:id/status', authenticateJWT, requireRole(['COLLEGE_ADMIN', 'COMPANY']), CollaborationsController.updateProgramStatus);
router.delete('/:id', authenticateJWT, requireRole(['COLLEGE_ADMIN', 'COMPANY']), CollaborationsController.deleteProgram);

router.post('/:id/eoi', authenticateJWT, requireRole(['ACADEMICIAN']), CollaborationsController.submitEoi);
router.patch('/eoi/:eoiId/status', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), CollaborationsController.updateEoiStatus);

export default router;
