import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import healthRoutes from './modules/health/health.routes.js';
import assessmentsRoutes from './modules/assessments/assessments.routes.js';
import skillsRoutes from './modules/skills/skills.routes.js';
import studentRoutes from './modules/student/student.routes.js';
import opportunitiesRoutes from './modules/opportunities/opportunities.routes.js';
import applicationsRoutes from './modules/applications/applications.routes.js';
import companyRoutes from './modules/company/company.routes.js';
import documentsRoutes from './modules/documents/documents.routes.js';
import { aiRoutes } from './modules/ai/ai.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import academicianRoutes from './modules/academician/academician.routes.js';
import collaborationsRoutes from './modules/collaborations/collaborations.routes.js';

export const app = express();

// Trust HTTPS reverse proxy (Render / Vercel) for secure cookies & client IP
app.set('trust proxy', 1);

// Security Headers
app.use(helmet());

// CORS configuration supporting credentials (cookies)
app.use(
  cors({
    origin: env.APP_FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
  })
);

// Body and Cookie Parsers (10MB limit for image analysis)
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser(env.COOKIE_SECRET));

// API Routing
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/assessments', assessmentsRoutes);
app.use('/api/v1/skills', skillsRoutes);
app.use('/api/v1/student', studentRoutes);
app.use('/api/v1/opportunities', opportunitiesRoutes);
app.use('/api/v1/applications', applicationsRoutes);
app.use('/api/v1/company', companyRoutes);
app.use('/api/v1/documents', documentsRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/academician', academicianRoutes);
app.use('/api/v1/collaborations', collaborationsRoutes);

// Global Error Handler
app.use(errorHandler);
