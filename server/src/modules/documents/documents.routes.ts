import { Router } from 'express';
import { authenticateJWT } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import { DocumentsController } from './documents.controller.js';

const router = Router();

// Upload signature generation (Student direct-to-Cloudinary upload)
router.post(
  '/upload-signature',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.getUploadSignature
);

// Student documents vault CRUD
router.get(
  '/',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.getStudentDocuments
);

router.post(
  '/',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.createDocument
);

router.delete(
  '/:id',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.deleteDocument
);

// Signed download delivery URL (Student owner, Company with active consent grant, or College Admin)
router.get(
  '/:id/access-url',
  authenticateJWT,
  requireRole(['STUDENT', 'COMPANY', 'COLLEGE_ADMIN']),
  DocumentsController.getDocumentAccessUrl
);

// Consent revocation by student (DPDP compliance)
router.patch(
  '/consent-grants/:id/revoke',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.revokeConsentGrant
);

// Student portfolio items CRUD
router.get(
  '/portfolio/items',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.getPortfolioItems
);

router.post(
  '/portfolio/items',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.createPortfolioItem
);

router.delete(
  '/portfolio/items/:id',
  authenticateJWT,
  requireRole(['STUDENT']),
  DocumentsController.deletePortfolioItem
);

export default router;
