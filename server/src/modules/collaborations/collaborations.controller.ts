import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import {
  CollaborationStatus,
  CollaborationType,
  EoiStatus,
} from '@prisma/client';

function resolveCollabType(raw?: string): CollaborationType {
  const val = String(raw || '').toUpperCase();
  if (val.includes('RESEARCH')) return CollaborationType.JOINT_RESEARCH;
  if (val.includes('CONSULT')) return CollaborationType.CONSULTANCY;
  if (val.includes('WORKSHOP')) return CollaborationType.WORKSHOP;
  if (val.includes('GUEST')) return CollaborationType.GUEST_LECTURE;
  if (val.includes('TRAIN')) return CollaborationType.INDUSTRIAL_TRAINING;
  if (val.includes('INTERN')) return CollaborationType.FACULTY_INTERNSHIP;
  return CollaborationType.FDP;
}

function mapTypeLabel(type: CollaborationType): string {
  switch (type) {
    case CollaborationType.JOINT_RESEARCH:
      return 'Joint Sponsored Research';
    case CollaborationType.CONSULTANCY:
      return 'Technical Consultancy / Advisory';
    case CollaborationType.WORKSHOP:
      return 'Curriculum Workshop & Bootcamp';
    case CollaborationType.GUEST_LECTURE:
      return 'Industry Guest Lecture Series';
    default:
      return 'Faculty Development Program (FDP)';
  }
}

export class CollaborationsController {
  /**
   * GET /api/v1/collaborations
   */
  public static async listAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const [programs, eois] = await Promise.all([
        prisma.collaborationProgram.findMany({
          include: {
            company: {
              include: { user: { select: { email: true } } },
            },
            _count: { select: { expressionsOfInterest: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.expressionOfInterest.findMany({
          include: {
            program: {
              include: { company: { select: { companyName: true } } },
            },
            academician: {
              include: { department: { select: { name: true } } },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      const mappedPrograms = programs.map((p, idx) => ({
        id: p.id,
        title: p.title,
        companyName: p.company?.companyName || 'Corporate Partner',
        companyRef: `PRT-2026-${String(idx + 72).padStart(3, '0')}`,
        type:
          p.type === CollaborationType.JOINT_RESEARCH
            ? 'JOINT_RESEARCH'
            : p.type === CollaborationType.CONSULTANCY
            ? 'CONSULTANCY'
            : p.type === CollaborationType.WORKSHOP
            ? 'WORKSHOP'
            : 'FDP',
        typeLabel: mapTypeLabel(p.type),
        department: p.department || 'Computer Science & Engineering',
        duration: p.durationWeeks ? `${p.durationWeeks} Weeks · Hybrid` : '4 Weeks · Hybrid',
        stipendOrHonorarium: p.stipendOrHonorarium || '₹45,000 Academic Honorarium',
        seatsTotal: p.seatsTotal || 4,
        seatsFilled: p.seatsFilled || 0,
        deadline: p.deadline
          ? p.deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : 'Dec 20, 2026',
        status:
          p.status === CollaborationStatus.APPROVED
            ? ('APPROVED' as const)
            : p.status === CollaborationStatus.CLOSED
            ? ('ARCHIVED' as const)
            : ('PENDING' as const),
        location: p.location || p.company?.headquarters || 'SISTec Campus & Partner Hub',
        overview: p.description,
        objectives:
          Array.isArray(p.objectives) && p.objectives.length > 0
            ? p.objectives
            : [p.description],
        prerequisites: p.prerequisites
          ? p.prerequisites.split(/[.;]\s*/).filter(Boolean)
          : ['Faculty appointment in Engineering or Science department'],
        contactEmail: p.contactEmail || p.company?.user?.email || 'partnerships@skillbridge.edu',
      }));

      const mappedEois = eois.map((e) => {
        const uiStatus =
          e.status === EoiStatus.ACCEPTED
            ? ('ACCEPTED' as const)
            : e.status === EoiStatus.REJECTED
            ? ('DECLINED' as const)
            : ('SUBMITTED' as const);
        return {
          id: e.id,
          programId: e.programId,
          programTitle: e.program?.title || 'Collaboration Program',
          companyName: e.program?.company?.companyName || 'Corporate Partner',
          facultyId: e.academician?.employeeId || e.academicianId,
          facultyName: e.academician?.fullName || 'Faculty Member',
          department: e.academician?.department?.name || 'Computer Science & Engineering',
          statement: e.statement,
          submittedDate: e.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          status: uiStatus,
          statusLabel:
            uiStatus === 'ACCEPTED'
              ? 'Accepted by Partner'
              : uiStatus === 'DECLINED'
              ? 'Declined'
              : 'Pending Sponsor Review',
          companyFeedback: e.companyFeedback ?? undefined,
        };
      });

      return res.json({
        success: true,
        data: {
          programs: mappedPrograms,
          eois: mappedEois,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/collaborations
   */
  public static async createProgram(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        title,
        companyName,
        type,
        department,
        duration,
        stipendOrHonorarium,
        seatsTotal,
        deadline,
        status,
        location,
        overview,
        objectives,
        prerequisites,
        contactEmail,
      } = req.body;

      if (!title || !overview) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Program title and overview are required' } });
      }

      const college = await prisma.college.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!college) {
        return res.status(500).json({ success: false, error: { code: 'NO_COLLEGE', message: 'College missing' } });
      }

      let company = await prisma.companyProfile.findFirst({
        where: companyName
          ? { companyName: { contains: companyName, mode: 'insensitive' } }
          : undefined,
      });
      if (!company) {
        company = await prisma.companyProfile.findFirst();
      }
      if (!company) {
        return res.status(404).json({ success: false, error: { code: 'NO_COMPANY', message: 'No partner company found' } });
      }

      const weeksMatch = String(duration || '').match(/\d+/);
      const durationWeeks = weeksMatch ? Number(weeksMatch[0]) : 4;
      const parsedDeadline = deadline && !Number.isNaN(Date.parse(deadline)) ? new Date(deadline) : new Date('2026-12-25');

      const created = await prisma.collaborationProgram.create({
        data: {
          collegeId: college.id,
          companyId: company.id,
          title,
          type: resolveCollabType(type),
          description: overview,
          prerequisites: Array.isArray(prerequisites) ? prerequisites.join('; ') : prerequisites || null,
          durationWeeks,
          department: department || 'Computer Science & Engineering',
          stipendOrHonorarium: stipendOrHonorarium || '₹45,000 Academic Honorarium',
          seatsTotal: Number(seatsTotal) || 4,
          seatsFilled: 0,
          deadline: parsedDeadline,
          location: location || company.headquarters,
          objectives: Array.isArray(objectives) ? objectives : [overview],
          contactEmail: contactEmail || 'partnerships@skillbridge.edu',
          status:
            status === 'APPROVED'
              ? CollaborationStatus.APPROVED
              : status === 'ARCHIVED' || status === 'CLOSED'
              ? CollaborationStatus.CLOSED
              : CollaborationStatus.PENDING_APPROVAL,
        },
      });

      return res.status(201).json({ success: true, data: { id: created.id } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/collaborations/:id/status
   */
  public static async updateProgramStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const nextStatus: CollaborationStatus =
        status === 'APPROVED'
          ? CollaborationStatus.APPROVED
          : status === 'ARCHIVED' || status === 'CLOSED'
          ? CollaborationStatus.CLOSED
          : CollaborationStatus.PENDING_APPROVAL;

      const updated = await prisma.collaborationProgram.update({
        where: { id },
        data: { status: nextStatus },
      });

      return res.json({ success: true, data: { id: updated.id, status: updated.status } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/collaborations/:id
   */
  public static async deleteProgram(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await prisma.collaborationProgram.delete({ where: { id } });
      return res.json({ success: true, data: { deletedId: id } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/collaborations/:id/eoi
   */
  public static async submitEoi(req: Request, res: Response, next: NextFunction) {
    try {
      const { id: programId } = req.params;
      const { statement } = req.body;
      const userId = req.user?.userId;

      if (!userId || !statement) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Statement of interest is required' } });
      }

      const acad = await prisma.academicianProfile.findUnique({ where: { userId } });
      if (!acad) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Academician profile not found' } });
      }

      const eoi = await prisma.expressionOfInterest.upsert({
        where: {
          programId_academicianId: {
            programId,
            academicianId: acad.id,
          },
        },
        update: {
          statement,
          status: EoiStatus.SUBMITTED,
        },
        create: {
          programId,
          academicianId: acad.id,
          statement,
          status: EoiStatus.SUBMITTED,
        },
      });

      return res.status(201).json({ success: true, data: { eoi } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/collaborations/eoi/:eoiId/status
   */
  public static async updateEoiStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { eoiId } = req.params;
      const { status, feedback } = req.body;

      const existing = await prisma.expressionOfInterest.findUnique({
        where: { id: eoiId },
        include: { program: true },
      });

      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'EOI not found' } });
      }

      const nextStatus: EoiStatus =
        status === 'ACCEPTED'
          ? EoiStatus.ACCEPTED
          : status === 'DECLINED' || status === 'REJECTED'
          ? EoiStatus.REJECTED
          : EoiStatus.SUBMITTED;

      const updated = await prisma.expressionOfInterest.update({
        where: { id: eoiId },
        data: {
          status: nextStatus,
          ...(feedback !== undefined ? { companyFeedback: feedback } : {}),
        },
      });

      if (nextStatus === EoiStatus.ACCEPTED && existing.status !== EoiStatus.ACCEPTED) {
        await prisma.collaborationProgram.update({
          where: { id: existing.programId },
          data: {
            seatsFilled: Math.min(existing.program.seatsTotal, existing.program.seatsFilled + 1),
          },
        });
      }

      return res.json({ success: true, data: { eoi: updated } });
    } catch (error) {
      next(error);
    }
  }
}
