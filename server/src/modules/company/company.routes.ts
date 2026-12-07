import { Router } from 'express';
import { CompanyController } from './company.controller.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';

const router = Router();

router.get('/dashboard', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), CompanyController.getCompanyDashboard);
router.get('/profile', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), CompanyController.getCompanyProfile);
router.put('/profile', authenticateJWT, requireRole(['COMPANY']), CompanyController.updateCompanyProfile);
router.get('/applicants', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), CompanyController.getAllCompanyApplicants);
router.get('/opportunities/:id/applicants', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), CompanyController.getOpportunityApplicants);
router.get('/candidates/:studentId', authenticateJWT, requireRole(['COMPANY', 'COLLEGE_ADMIN']), CompanyController.getCandidateDossier);

export default router;
