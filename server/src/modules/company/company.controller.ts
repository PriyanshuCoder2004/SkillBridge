import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import { ApplicationStatus } from '@prisma/client';

export class CompanyController {
  /**
   * Company Dashboard metrics & recent applicants overview
   */
  public static async getCompanyDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const company = await prisma.companyProfile.findUnique({
        where: { userId: user?.userId },
        include: {
          user: { select: { email: true } },
          opportunities: {
            include: {
              _count: { select: { applications: true } },
            },
          },
        },
      });

      if (!company) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Company not found' } });
      }

      const opportunityIds = company.opportunities.map((o) => o.id);

      // Applicant statistics
      const [totalApplicants, shortlistedCount, interviewCount, recentApplications] = await Promise.all([
        prisma.application.count({ where: { opportunityId: { in: opportunityIds } } }),
        prisma.application.count({
          where: { opportunityId: { in: opportunityIds }, status: ApplicationStatus.SHORTLISTED },
        }),
        prisma.application.count({
          where: { opportunityId: { in: opportunityIds }, status: ApplicationStatus.INTERVIEW },
        }),
        prisma.application.findMany({
          where: { opportunityId: { in: opportunityIds } },
          include: {
            student: {
              select: {
                id: true,
                fullName: true,
                studentId: true,
                cgpa: true,
                department: { select: { name: true, code: true } },
              },
            },
            opportunity: { select: { id: true, title: true, type: true } },
            interviews: { orderBy: { scheduledAt: 'desc' }, take: 1 },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
      ]);

      return res.json({
        success: true,
        data: {
          metrics: {
            activeListings: company.opportunities.length,
            totalApplicants,
            shortlistedCount,
            interviewCount,
          },
          company: {
            id: company.id,
            companyName: company.companyName,
            industrySector: company.industrySector,
            verificationStatus: company.verificationStatus,
            recruiterName: company.recruiterName,
            recruiterEmail: company.user?.email || '',
            headquarters: company.headquarters,
          },
          recentApplications,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get company profile
   */
  public static async getCompanyProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const company = await prisma.companyProfile.findUnique({
        where: { userId: user?.userId },
      });

      if (!company) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Company profile not found' } });
      }

      return res.json({ success: true, data: { company } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update company profile
   */
  public static async updateCompanyProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { companyName, industrySector, websiteUrl, headquarters, recruiterName, recruiterPhone } = req.body;

      const updated = await prisma.companyProfile.update({
        where: { userId: user?.userId },
        data: {
          companyName,
          industrySector,
          websiteUrl,
          headquarters,
          recruiterName,
          recruiterPhone,
        },
      });

      return res.json({ success: true, data: { company: updated } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get applicants for a specific opportunity
   */
  public static async getOpportunityApplicants(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { id: opportunityId } = req.params;

      const company = await prisma.companyProfile.findUnique({ where: { userId: user?.userId } });

      const opp = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
      if (!opp) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Opportunity not found' } });
      }

      if (user?.role === 'COMPANY' && opp.companyId !== company?.id) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Unauthorized' } });
      }

      const applications = await prisma.application.findMany({
        where: { opportunityId },
        include: {
          student: {
            include: {
              department: { select: { code: true, name: true } },
              skillScores: { include: { skill: { select: { name: true } } } },
              portfolioItems: true,
            },
          },
          interviews: true,
          statusHistory: { orderBy: { createdAt: 'desc' } },
        },
        orderBy: { matchScore: 'desc' },
      });

      return res.json({ success: true, data: { applications } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Recruiter view of candidate dossier
   */
  public static async getCandidateDossier(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId } = req.params;

      const student = await prisma.studentProfile.findUnique({
        where: { id: studentId },
        include: {
          department: true,
          targetRole: true,
          skillScores: { include: { skill: true } },
          selfReportedSkills: { include: { skill: true } },
          portfolioItems: true,
        },
      });

      if (!student) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Candidate not found' } });
      }

      return res.json({ success: true, data: { candidate: student } });
    } catch (error) {
      next(error);
    }
  }
}
