import { Router } from 'express';
import { AdminController } from './admin.controller.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

router.get('/profile', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.getProfile);
router.put('/profile', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.updateProfile);

router.get('/users', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.listUsers);
router.post('/users', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.createUser);
router.patch('/users/:id/status', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.updateUserStatus);
router.delete('/users/:id', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.deleteUser);

router.get('/partners', authenticateJWT, requireRole(['COLLEGE_ADMIN', 'ACADEMICIAN', 'COMPANY', 'STUDENT']), AdminController.listPartners);
router.post('/partners', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.createPartner);
router.patch('/partners/:id/status', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.updatePartnerStatus);

router.patch('/applications/:id/clearance', authenticateJWT, requireRole(['COLLEGE_ADMIN']), AdminController.updateTpoClearance);
router.get('/analytics', authenticateJWT, requireRole(['COLLEGE_ADMIN', 'ACADEMICIAN']), AdminController.getAnalytics);

export default router;
