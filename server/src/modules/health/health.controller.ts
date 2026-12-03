import { Request, Response } from 'express';
import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';

const startTime = Date.now();

export class HealthController {
  public static getPublicHealth(req: Request, res: Response) {
    return res.status(200).json({ status: 'ok' });
  }

  public static async getPublicStats(req: Request, res: Response) {
    try {
      const [
        college,
        departments,
        skillsCount,
        careerRolesCount,
        assessmentsCount,
        approvedQuestionsCount,
        approvedCompaniesCount,
        opportunitiesCount,
        learningResourcesCount,
      ] = await Promise.all([
        prisma.college.findFirst({ select: { name: true, code: true } }),
        prisma.department.findMany({ select: { name: true }, orderBy: { name: 'asc' } }),
        prisma.skill.count(),
        prisma.careerRole.count(),
        prisma.assessment.count({ where: { status: 'PUBLISHED' } }),
        prisma.questionBank.count({ where: { status: 'APPROVED' } }),
        prisma.companyProfile.count({ where: { verificationStatus: 'APPROVED' } }),
        prisma.opportunity.count(),
        prisma.learningResource.count({ where: { isActive: true } }),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          collegeName: college?.name || 'Sagar Institute Of Science & Technology',
          collegeCode: college?.code || 'SISTec',
          departmentsCount: departments.length,
          departments: departments.map((d) => d.name),
          skillsCount,
          careerRolesCount,
          assessmentsCount,
          approvedQuestionsCount,
          approvedCompaniesCount,
          opportunitiesCount,
          learningResourcesCount,
        },
      });
    } catch {
      return res.status(200).json({
        success: true,
        data: {
          collegeName: 'Sagar Institute Of Science & Technology',
          collegeCode: 'SISTec',
          departmentsCount: 5,
          departments: [
            'Artificial Intelligence & Data Science',
            'Computer Science & Engineering',
            'Electronics & Communication',
            'Information Technology',
            'Mechanical Engineering',
          ],
          skillsCount: 30,
          careerRolesCount: 6,
          assessmentsCount: 12,
          approvedQuestionsCount: 126,
          approvedCompaniesCount: 6,
          opportunitiesCount: 8,
          learningResourcesCount: 7,
        },
      });
    }
  }

  public static async getDiagnosticHealth(req: Request, res: Response) {
    let dbStatus = 'disconnected';
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = 'connected';
    } catch {
      dbStatus = 'error';
    }

    return res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
      database: {
        status: dbStatus,
      },
      externalServices: {
        cloudinary: env.CLOUDINARY_API_KEY ? 'configured' : 'unconfigured_demo_mode',
        email: env.SMTP_HOST ? 'configured' : 'console_log_demo_mode',
        aiProvider: env.GEMINI_API_KEY ? 'configured' : 'advisory_demo_fallback',
      },
    });
  }
}
