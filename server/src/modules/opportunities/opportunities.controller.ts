import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import { OpportunityMatchingEngine } from './matching.engine.js';
import { OpportunityStatus, OpportunityType, WorkMode } from '@prisma/client';

function normalizeOpportunityType(raw?: string): OpportunityType {
  const val = (raw || '').toUpperCase();
  if (val.includes('FULL')) return OpportunityType.FULL_TIME_JOB;
  if (val.includes('CAPSTONE') || val.includes('LIVE_PROJECT') || val.includes('PROJECT')) return OpportunityType.LIVE_PROJECT;
  if (val.includes('APPRENTICE')) return OpportunityType.APPRENTICESHIP;
  if (val.includes('WORKSHOP')) return OpportunityType.WORKSHOP;
  return OpportunityType.INTERNSHIP;
}

function normalizeWorkMode(raw?: string): WorkMode {
  const val = (raw || '').toUpperCase();
  if (val.includes('REMOTE')) return WorkMode.REMOTE;
  if (val.includes('ON_SITE') || val.includes('ON-CAMPUS') || val.includes('CAMPUS') || val.includes('PHYSICAL')) {
    return WorkMode.ON_SITE;
  }
  return WorkMode.HYBRID;
}

async function resolveSkillRequirements(requiredSkills?: any[], skillNames?: string[]) {
  if (Array.isArray(requiredSkills) && requiredSkills.length > 0 && requiredSkills[0]?.skillId) {
    return requiredSkills.map((sk: any) => ({
      skillId: sk.skillId,
      minProficiency: sk.minProficiency || 70,
      isRequired: sk.isRequired !== false,
    }));
  }

  if (Array.isArray(skillNames) && skillNames.length > 0) {
    const allSkills = await prisma.skill.findMany({ select: { id: true, name: true } });
    const matchedIds = new Set<string>();
    for (const rawName of skillNames) {
      const needle = String(rawName).trim().toLowerCase();
      if (!needle) continue;
      const exact = allSkills.find((s) => s.name.toLowerCase() === needle);
      const partial =
        exact ||
        allSkills.find(
          (s) => s.name.toLowerCase().includes(needle) || needle.includes(s.name.toLowerCase())
        );
      if (partial) matchedIds.add(partial.id);
    }
    return Array.from(matchedIds).map((skillId) => ({
      skillId,
      minProficiency: 70,
      isRequired: true,
    }));
  }

  return [];
}

export class OpportunitiesController {
  /**
   * List opportunities with personalized match scores & eligibility for students
   */
  public static async listOpportunities(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { search, type, workMode, status, mine } = req.query;

      // Filter conditions
      const where: any = {};

      if (user?.role === 'STUDENT' || !user) {
        where.status = OpportunityStatus.APPROVED;
      } else if (user.role === 'COMPANY') {
        if (mine === 'true') {
          where.company = { userId: user.userId };
          if (status) {
            where.status = status as OpportunityStatus;
          }
        } else {
          where.AND = [
            {
              OR: [
                { status: OpportunityStatus.APPROVED },
                { company: { userId: user.userId } },
              ],
            },
          ];
          if (status) {
            where.AND.push({ status: status as OpportunityStatus });
          }
        }
      } else if (status) {
        where.status = status as OpportunityStatus;
      }

      if (type) {
        where.type = type as OpportunityType;
      }

      if (workMode) {
        where.workMode = workMode as WorkMode;
      }

      if (search && typeof search === 'string') {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { location: { contains: search, mode: 'insensitive' } },
          { company: { companyName: { contains: search, mode: 'insensitive' } } },
        ];
      }

      const opportunities = await prisma.opportunity.findMany({
        where,
        include: {
          company: {
            select: {
              id: true,
              companyName: true,
              industrySector: true,
              websiteUrl: true,
              verificationStatus: true,
              headquarters: true,
            },
          },
          requiredSkills: {
            include: {
              skill: {
                select: { id: true, name: true },
              },
            },
          },
          _count: {
            select: { applications: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      // If user is a student, compute personalized matching & eligibility
      let studentProfile: any = null;
      let bookmarkedIds = new Set<string>();
      let appliedMap = new Map<string, string>(); // opportunityId -> applicationStatus

      if (user?.role === 'STUDENT') {
        studentProfile = await prisma.studentProfile.findUnique({
          where: { userId: user.userId },
          include: {
            department: { select: { code: true, name: true } },
            skillScores: true,
            bookmarks: { select: { opportunityId: true } },
            applications: { select: { opportunityId: true, status: true } },
          },
        });

        if (studentProfile) {
          studentProfile.bookmarks.forEach((b: any) => bookmarkedIds.add(b.opportunityId));
          studentProfile.applications.forEach((a: any) => appliedMap.set(a.opportunityId, a.status));
        }
      }

      const formatted = opportunities.map((opp) => {
        let matchResult = null;
        if (studentProfile) {
          matchResult = OpportunityMatchingEngine.evaluateMatch(opp, studentProfile);
        }

        const isBookmarked = bookmarkedIds.has(opp.id);
        const applicationStatus = appliedMap.get(opp.id) || null;

        return {
          id: opp.id,
          title: opp.title,
          type: opp.type,
          description: opp.description,
          responsibilities: opp.responsibilities,
          eligibilityCriteria: opp.eligibilityCriteria,
          minCgpa: opp.minCgpa,
          allowedDepartments: opp.allowedDepartments,
          openings: opp.openings,
          stipendSalary: opp.stipendSalary,
          location: opp.location,
          workMode: opp.workMode,
          deadline: opp.deadline,
          status: opp.status,
          approvalNotes: opp.approvalNotes,
          createdAt: opp.createdAt,
          company: opp.company,
          requiredSkills: opp.requiredSkills.map((rs) => ({
            skillId: rs.skillId,
            skillName: rs.skill.name,
            minProficiency: rs.minProficiency,
            isRequired: rs.isRequired,
          })),
          applicationCount: opp._count.applications,
          isBookmarked,
          hasApplied: !!applicationStatus,
          applicationStatus,
          matchResult: matchResult
            ? {
                matchScore: matchResult.matchScore,
                isEligible: matchResult.isEligible,
                ineligibilityReasons: matchResult.ineligibilityReasons,
                skillBreakdown: matchResult.skillBreakdown,
              }
            : null,
        };
      });

      // If student requested, can sort by matchScore descending
      if (user?.role === 'STUDENT') {
        formatted.sort((a, b) => (b.matchResult?.matchScore || 0) - (a.matchResult?.matchScore || 0));
      }

      return res.json({
        success: true,
        data: { opportunities: formatted },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get single opportunity details
   */
  public static async getOpportunity(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const user = req.user;

      const opp = await prisma.opportunity.findUnique({
        where: { id },
        include: {
          company: {
            select: {
              id: true,
              companyName: true,
              industrySector: true,
              websiteUrl: true,
              verificationStatus: true,
              recruiterName: true,
              headquarters: true,
              user: { select: { email: true } },
            },
          },
          requiredSkills: {
            include: {
              skill: {
                select: { id: true, name: true, category: { select: { name: true } } },
              },
            },
          },
          _count: {
            select: { applications: true },
          },
        },
      });

      if (!opp) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Opportunity not found' },
        });
      }

      let matchResult = null;
      let isBookmarked = false;
      let existingApplication = null;

      if (user?.role === 'STUDENT') {
        const studentProfile = await prisma.studentProfile.findUnique({
          where: { userId: user.userId },
          include: {
            department: { select: { code: true, name: true } },
            skillScores: true,
            bookmarks: { where: { opportunityId: id } },
            applications: { where: { opportunityId: id } },
          },
        });

        if (studentProfile) {
          matchResult = OpportunityMatchingEngine.evaluateMatch(opp, studentProfile);
          isBookmarked = studentProfile.bookmarks.length > 0;
          existingApplication = studentProfile.applications[0] || null;
        }
      }

      return res.json({
        success: true,
        data: {
          opportunity: {
            ...opp,
            isBookmarked,
            hasApplied: !!existingApplication,
            application: existingApplication,
            matchResult,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create opportunity (Company or Admin)
   */
  public static async createOpportunity(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Auth required' } });
      }

      let companyId: string | null = null;
      if (user.role === 'COMPANY') {
        const company = await prisma.companyProfile.findUnique({ where: { userId: user.userId } });
        if (!company) {
          return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Company profile required' } });
        }
        companyId = company.id;
      } else if (user.role === 'COLLEGE_ADMIN' && req.body.companyId) {
        companyId = req.body.companyId;
      }

      if (!companyId) {
        return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Company ID required' } });
      }

      const {
        title,
        type,
        description,
        responsibilities,
        eligibilityCriteria,
        minCgpa,
        allowedDepartments,
        targetBatchYears,
        openings,
        stipendSalary,
        stipend,
        location,
        workMode,
        mode,
        deadline,
        requiredSkills,
        skills,
      } = req.body;

      const resolvedSkills = await resolveSkillRequirements(requiredSkills, skills);
      const parsedDeadline = deadline ? new Date(deadline) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const safeDeadline = Number.isNaN(parsedDeadline.getTime())
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        : parsedDeadline;
      const resolvedComp =
        stipendSalary ||
        (stipend ? `₹${String(stipend).replace(/[^0-9,]/g, '') || stipend} / mo` : 'Competitive');

      const opportunity = await prisma.opportunity.create({
        data: {
          collegeId: user.collegeId,
          companyId,
          title,
          type: normalizeOpportunityType(type),
          description: description || 'Campus recruitment requisition posted via company portal.',
          responsibilities: responsibilities || description || 'Collaborate with engineering mentors on assigned deliverables.',
          eligibilityCriteria,
          minCgpa: minCgpa ? parseFloat(String(minCgpa)) : null,
          allowedDepartments: allowedDepartments || [],
          targetBatchYears: targetBatchYears || [2026],
          openings: openings ? parseInt(String(openings), 10) : 1,
          stipendSalary: resolvedComp,
          location: location || 'Bangalore / Campus Hub',
          workMode: normalizeWorkMode(workMode || mode),
          deadline: safeDeadline,
          status: user.role === 'COLLEGE_ADMIN' ? OpportunityStatus.APPROVED : OpportunityStatus.PENDING_APPROVAL,
          requiredSkills: resolvedSkills.length > 0 ? { create: resolvedSkills } : undefined,
        },
        include: {
          requiredSkills: { include: { skill: true } },
          company: true,
        },
      });

      return res.status(201).json({
        success: true,
        data: { opportunity },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update an existing opportunity (owning Company or Admin)
   */
  public static async updateOpportunity(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { id } = req.params;
      if (!user) {
        return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Auth required' } });
      }

      const existing = await prisma.opportunity.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Opportunity not found' } });
      }

      if (user.role === 'COMPANY') {
        const company = await prisma.companyProfile.findUnique({ where: { userId: user.userId } });
        if (!company || existing.companyId !== company.id) {
          return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Unauthorized' } });
        }
      }

      const {
        title,
        type,
        description,
        responsibilities,
        minCgpa,
        stipendSalary,
        stipend,
        location,
        workMode,
        mode,
        deadline,
        skills,
        requiredSkills,
      } = req.body;

      const parsedDeadline = deadline ? new Date(deadline) : existing.deadline;
      const safeDeadline = Number.isNaN(parsedDeadline.getTime()) ? existing.deadline : parsedDeadline;
      const resolvedComp =
        stipendSalary ??
        (stipend ? `₹${String(stipend).replace(/[^0-9,]/g, '') || stipend} / mo` : existing.stipendSalary);

      const resolvedSkills =
        skills || requiredSkills ? await resolveSkillRequirements(requiredSkills, skills) : null;

      const updated = await prisma.opportunity.update({
        where: { id },
        data: {
          title: title ?? existing.title,
          type: type ? normalizeOpportunityType(type) : existing.type,
          description: description ?? existing.description,
          responsibilities: responsibilities ?? existing.responsibilities,
          minCgpa: minCgpa !== undefined ? (minCgpa ? parseFloat(String(minCgpa)) : null) : existing.minCgpa,
          stipendSalary: resolvedComp,
          location: location ?? existing.location,
          workMode: workMode || mode ? normalizeWorkMode(workMode || mode) : existing.workMode,
          deadline: safeDeadline,
          ...(resolvedSkills && resolvedSkills.length > 0
            ? {
                requiredSkills: {
                  deleteMany: {},
                  create: resolvedSkills,
                },
              }
            : {}),
        },
        include: {
          requiredSkills: { include: { skill: true } },
          company: true,
        },
      });

      return res.json({
        success: true,
        data: { opportunity: updated },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Toggle student bookmark
   */
  public static async toggleBookmark(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const { id: opportunityId } = req.params;

      const student = await prisma.studentProfile.findUnique({ where: { userId: user?.userId } });
      if (!student) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Student only' } });
      }

      const existing = await prisma.opportunityBookmark.findFirst({
        where: { studentId: student.id, opportunityId },
      });

      if (existing) {
        await prisma.opportunityBookmark.delete({ where: { id: existing.id } });
        return res.json({ success: true, data: { isBookmarked: false } });
      } else {
        await prisma.opportunityBookmark.create({
          data: { studentId: student.id, opportunityId },
        });
        return res.json({ success: true, data: { isBookmarked: true } });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin approves an opportunity
   */
  public static async approveOpportunity(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { remarks } = req.body;
      const user = req.user;

      const updated = await prisma.opportunity.update({
        where: { id },
        data: {
          status: OpportunityStatus.APPROVED,
          approvedById: user?.userId,
          approvalNotes: remarks || 'Approved by Institutional Training & Placement Office',
        },
      });

      return res.json({
        success: true,
        data: { opportunity: updated },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin rejects an opportunity
   */
  public static async rejectOpportunity(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { remarks, reason } = req.body;
      const user = req.user;

      const updated = await prisma.opportunity.update({
        where: { id },
        data: {
          status: OpportunityStatus.REJECTED,
          approvedById: user?.userId,
          approvalNotes: remarks || reason || 'Does not satisfy institutional placement criteria',
        },
      });

      return res.json({
        success: true,
        data: { opportunity: updated },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Company/Admin pauses (CLOSED) or reopens (APPROVED) an opportunity
   */
  public static async toggleStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const user = req.user;

      const existing = await prisma.opportunity.findUnique({
        where: { id },
        include: { company: true },
      });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Opportunity not found' } });
      }
      if (user?.role === 'COMPANY' && existing.company.userId !== user.userId) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Cannot modify another company posting' } });
      }

      const nextStatus: OpportunityStatus =
        status === 'CLOSED'
          ? OpportunityStatus.CLOSED
          : status === 'APPROVED'
          ? OpportunityStatus.APPROVED
          : existing.status === OpportunityStatus.CLOSED
          ? OpportunityStatus.APPROVED
          : OpportunityStatus.CLOSED;

      const updated = await prisma.opportunity.update({
        where: { id },
        data: { status: nextStatus },
      });

      return res.json({ success: true, data: { opportunity: updated } });
    } catch (error) {
      next(error);
    }
  }
}
