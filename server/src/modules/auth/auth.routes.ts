import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { validateOrigin } from '../../middleware/origin.middleware.js';
import { authenticateJWT } from '../../middleware/auth.middleware.js';

const router = Router();

// Current User Profile
router.get('/me', authenticateJWT, AuthController.getMe);

// Public Authentication & Onboarding Metadata
router.get('/departments', AuthController.getDepartments);
router.post('/login', AuthController.login);

// Public Role Registrations
router.post('/register/student', AuthController.registerStudent);
router.post('/register/company', AuthController.registerCompany);
router.post('/register/academician', AuthController.registerAcademician);

// Email Verification
router.post('/verify-email', AuthController.verifyEmail);
router.post('/resend-verification', AuthController.resendVerification);

// Password Recovery
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);

// Cookie-Authenticated Session Endpoints (Guarded by Origin Validation)
router.post('/refresh', validateOrigin, AuthController.refresh);
router.post('/logout', validateOrigin, AuthController.logout);

export default router;
