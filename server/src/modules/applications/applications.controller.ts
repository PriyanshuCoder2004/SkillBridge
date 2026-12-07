import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import { OpportunityMatchingEngine } from '../opportunities/matching.engine.js';
import { ApplicationStatus, InterviewMode, InterviewOutcome } from '@prisma/client';

export class ApplicationsController {
  /**
   * Student submits application with granular DPDP profile consent
   */
  public static async submitApplication(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const {
        opportunityId,
        profileConsentGranted,
        disclosedProfileFields,
        disclosedFields,
        consentTextVersion,
        consentVersion,
        consentedDocumentIds,
      } = req.body;

      if (!profileConsentGranted) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'CONSENT_REQUIRED',
            message: 'Application submission requires explicit confirmation of profile data disclosure consent.',
          },
        });
      }

      const student = await prisma.studentProfile.findUnique({
        where: { userId: user?.userId },
        include: {
          department: { select: { code: true, name: true } },
          skillScores: true,
        },
      });

      if (!student) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Student profile required to apply' },
        });
      }

      // Check duplicate application
      const existing = await prisma.application.findUnique({
        where: {
          opportunityId_studentId: {
            opportunityId,
            studentId: student.id,
          },
        },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_APPLICATION',
            message: 'You have already submitted an active application for this opportunity.',
          },
        });
      }

      // Fetch opportunity to evaluate hard eligibility
      const opp = await prisma.opportunity.findUnique({
        where: { id: opportunityId },
        include: {
          requiredSkills: { include: { skill: true } },
        },
      });

      if (!opp) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Opportunity not found' },
        });
      }

      if (opp.status !== 'APPROVED') {
        return res.status(400).json({
          success: false,
          error: { code: 'OPPORTUNITY_NOT_OPEN', message: 'This opportunity is not open for applications.' },
        });
      }

      const matchResult = OpportunityMatchingEngine.evaluateMatch(opp, student);
      if (!matchResult.isEligible) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INELIGIBLE',
            message: `Eligibility requirements not met: ${matchResult.ineligibilityReasons.join('; ')}`,
          },
        });
      }

      // Verify any consented document IDs belong to this student
      const validDocIds =
        Array.isArray(consentedDocumentIds) && consentedDocumentIds.length > 0
          ? (
              await prisma.document.findMany({
                where: { id: { in: consentedDocumentIds }, studentId: student.id },
                select: { id: true },
              })
            ).map((d) => d.id)
          : [];

      // Create Application with Audit History & Document Grants in a Transaction
      const application = await prisma.$transaction(async (tx) => {
        const app = await tx.application.create({
          data: {
            opportunityId,
            studentId: student.id,
            status: ApplicationStatus.APPLIED,
            matchScore: matchResult.matchScore,
            profileConsentGranted: true,
            disclosedProfileFields: disclosedProfileFields ||
              disclosedFields || [
                'fullName',
                'department',
                'cgpa',
                'verifiedSkills',
                'academicProjects',
              ],
            consentTextVersion: consentTextVersion || consentVersion || 'v1.0-2026-11',
            consentGrantedAt: new Date(),
          },
          include: {
            opportunity: {
              select: {
                title: true,
                company: { select: { companyName: true } },
              },
            },
          },
        });

        if (validDocIds.length > 0) {
          await tx.documentConsentGrant.createMany({
            data: validDocIds.map((docId) => ({
              applicationId: app.id,
              documentId: docId,
            })),
            skipDuplicates: true,
          });
        }

        await tx.applicationStatusHistory.create({
          data: {
            applicationId: app.id,
            actorId: user!.userId,
            fromStatus: null,
            toStatus: ApplicationStatus.APPLIED,
            remarks: `Application submitted with verified ${matchResult.matchScore}% Match Index and DPDP consent`,
          },
        });

        return app;
      });

      return res.status(201).json({
        success: true,
        data: { application },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List student's own applications
   */
  public static async listMyApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const student = await prisma.studentProfile.findUnique({ where: { userId: user?.userId } });

      if (!student) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Student only' } });
      }

      const applications = await prisma.application.findMany({
        where: { studentId: student.id },
        include: {
          opportunity: {
            include: {
              company: {
                select: {
                  id: true,
                  companyName: true,
                  industrySector: true,
                  headquarters: true,
                  websiteUrl: true,
                },
              },
            },
          },
          statusHistory: {
            orderBy: { createdAt: 'desc' },
          },
          interviews: {
            orderBy: { scheduledAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return res.json({
        success: true,
        data: { applications },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Student withdraws their application (allowed if APPLIED or UNDER_REVIEW)
   */
  public static async withdrawApplication(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { id } = req.params;

      const student = await prisma.studentProfile.findUnique({ where: { userId: user?.userId } });
      if (!student) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Student only' } });
      }

      const app = await prisma.application.findUnique({ where: { id } });
      if (!app || app.studentId !== student.id) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Application not found' } });
      }

      if (app.status === ApplicationStatus.SHORTLISTED || app.status === ApplicationStatus.INTERVIEW) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'WITHDRAWAL_LOCKED',
            message: 'Application cannot be withdrawn once shortlisted or scheduled for interview.',
          },
        });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const resApp = await tx.application.update({
          where: { id },
          data: { status: ApplicationStatus.WITHDRAWN },
        });

        await tx.applicationStatusHistory.create({
          data: {
            applicationId: id,
            actorId: user!.userId,
            fromStatus: app.status,
            toStatus: ApplicationStatus.WITHDRAWN,
            remarks: 'Application withdrawn by candidate',
          },
        });

        return resApp;
      });

      return res.json({
        success: true,
        data: { application: updated },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Company updates candidate application status
   */
  public static async updateApplicationStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { id } = req.params;
      const { status, remarks } = req.body;

      const company = await prisma.companyProfile.findUnique({ where: { userId: user?.userId } });
      if (!company && user?.role !== 'COLLEGE_ADMIN') {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Company only' } });
      }

      const app = await prisma.application.findUnique({
        where: { id },
        include: { opportunity: true },
      });

      if (!app) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Application not found' } });
      }

      // Security Ownership Guard: Company can only update applications for their own opportunities
      if (user?.role === 'COMPANY' && app.opportunity.companyId !== company?.id) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Unauthorized access to another employer candidate dossier.' },
        });
      }

      const rawStatus = String(status || '').toUpperCase();
      const normalizedStatus = (
        rawStatus === 'NOT_SELECTED' ? ApplicationStatus.REJECTED : rawStatus
      ) as ApplicationStatus;

      const updated = await prisma.$transaction(async (tx) => {
        const resApp = await tx.application.update({
          where: { id },
          data: {
            status: normalizedStatus,
            recruiterNotes: remarks || undefined,
          },
        });

        await tx.applicationStatusHistory.create({
          data: {
            applicationId: id,
            actorId: user!.userId,
            fromStatus: app.status,
            toStatus: normalizedStatus,
            remarks: remarks || `Status transitioned to ${normalizedStatus}`,
          },
        });

        return resApp;
      });

      return res.json({
        success: true,
        data: { application: updated },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Company schedules candidate interview
   */
  public static async scheduleInterview(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { id: applicationId } = req.params;
      const { scheduledAt, durationMinutes, mode, meetingUrl, instructions, notes, location } = req.body;

      const company = await prisma.companyProfile.findUnique({ where: { userId: user?.userId } });
      if (!company && user?.role !== 'COLLEGE_ADMIN') {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Company only' } });
      }

      const app = await prisma.application.findUnique({
        where: { id: applicationId },
        include: { opportunity: true },
      });

      if (!app) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Application not found' } });
      }

      if (user?.role === 'COMPANY' && app.opportunity.companyId !== company?.id) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Unauthorized access' } });
      }

      const rawMode = String(mode || '').toUpperCase();
      const normalizedMode =
        rawMode === 'CAMPUS' || rawMode === 'ON_CAMPUS'
          ? InterviewMode.ON_CAMPUS
          : InterviewMode.ONLINE_MEET;
      const combinedInstructions = [location ? `Venue: ${location}` : '', instructions || notes || '']
        .filter(Boolean)
        .join(' | ');

      const interview = await prisma.$transaction(async (tx) => {
        const createdInterview = await tx.interviewSchedule.create({
          data: {
            applicationId,
            scheduledById: user!.userId,
            scheduledAt: new Date(scheduledAt),
            durationMinutes: durationMinutes ? parseInt(String(durationMinutes), 10) : 30,
            mode: normalizedMode,
            meetingUrl: meetingUrl || (normalizedMode === InterviewMode.ONLINE_MEET ? 'https://meet.google.com/skillbridge-demo' : null),
            instructions: combinedInstructions || undefined,
            outcome: InterviewOutcome.SCHEDULED,
          },
        });

        await tx.application.update({
          where: { id: applicationId },
          data: { status: ApplicationStatus.INTERVIEW },
        });

        await tx.applicationStatusHistory.create({
          data: {
            applicationId,
            actorId: user!.userId,
            fromStatus: app.status,
            toStatus: ApplicationStatus.INTERVIEW,
            remarks: `Technical Interview scheduled for ${new Date(scheduledAt).toLocaleString()}`,
          },
        });

        return createdInterview;
      });

      return res.status(201).json({
        success: true,
        data: { interview },
      });
    } catch (error) {
      next(error);
    }
  }
}
