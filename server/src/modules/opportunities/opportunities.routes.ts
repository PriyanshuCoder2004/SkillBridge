import { Router } from 'express';
import { OpportunitiesController } from './opportunities.controller.js';
import { authenticateJWT, optionalAuthenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

// Public / Student Browsing
router.get('/', optionalAuthenticateJWT, OpportunitiesController.listOpportunities);
router.get('/:id', optionalAuthenticateJWT, OpportunitiesController.getOpportunity);

// Student Bookmarking
router.post('/:id/bookmark', authenticateJWT, requireRole(['STUDENT']), OpportunitiesController.toggleBookmark);

// Company & Admin Opportunity Authoring
router.post('/', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), OpportunitiesController.createOpportunity);
router.put('/:id', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), OpportunitiesController.updateOpportunity);
router.patch('/:id/status', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), OpportunitiesController.toggleStatus);

// Admin Governance
router.post('/:id/approve', authenticateJWT, requireRole(['COLLEGE_ADMIN']), OpportunitiesController.approveOpportunity);
router.post('/:id/reject', authenticateJWT, requireRole(['COLLEGE_ADMIN']), OpportunitiesController.rejectOpportunity);

export default router;
