import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import { UserRole } from '@prisma/client';

export class AcademicianController {
  /**
   * GET /api/v1/academician/profile
   */
  public static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          college: true,
          academicianProfile: {
            include: { department: true },
          },
        },
      });

      if (!user || !user.academicianProfile) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Academician profile not found' } });
      }

      const p = user.academicianProfile;
      const collabSet = new Set(p.collaborationInterests || []);

      return res.json({
        success: true,
        data: {
          profile: {
            id: p.employeeId,
            fullName: p.fullName,
            title: p.designation,
            department: p.department?.name ? `Department of ${p.department.name}` : 'Department of Computer Science & Engineering',
            collegeName: user.college?.name || 'Sagar Institute Of Science & Technology',
            employeeCode: p.employeeId,
            email: user.email,
            officeLocation: p.officeLocation || 'Room 412, CS Innovation Wing, North Quad Complex',
            advisingHours: p.advisingHours || 'Tue & Thu: 14:00 – 16:30 (Hybrid / CS Lab 4B)',
            bio: p.bio || `${p.designation} mentoring engineering cohorts and curriculum alignment initiatives.`,
            tenuredStatus: p.tenuredStatus || 'Tenured Faculty Member',
            joinedYear: p.joinedYear || '2021',
            profileCompleteness: 92,
            researchClusters: p.researchInterests || [],
            qualifications: Array.isArray(p.qualifications) ? p.qualifications : [],
            coursesTaught: Array.isArray(p.coursesTaught) ? p.coursesTaught : [],
            collaborationPreferences: {
              facultyDevelopment: collabSet.has('FDP'),
              jointResearch: collabSet.has('JOINT_RESEARCH'),
              industryConsultancy: collabSet.has('CONSULTANCY'),
              guestLectures: collabSet.has('GUEST_LECTURE'),
              studentCapstoneCoAdvising: collabSet.has('CAPSTONE'),
            },
            externalProfiles:
              p.externalProfiles && typeof p.externalProfiles === 'object'
                ? p.externalProfiles
                : {},
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/academician/profile
   */
  public static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
      }

      const existing = await prisma.academicianProfile.findUnique({ where: { userId } });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Academician profile not found' } });
      }

      const {
        fullName,
        title,
        designation,
        officeLocation,
        advisingHours,
        bio,
        tenuredStatus,
        joinedYear,
        researchClusters,
        qualifications,
        coursesTaught,
        collaborationPreferences,
        externalProfiles,
      } = req.body;

      let collaborationInterests = existing.collaborationInterests;
      if (collaborationPreferences && typeof collaborationPreferences === 'object') {
        const list: string[] = [];
        if (collaborationPreferences.facultyDevelopment) list.push('FDP');
        if (collaborationPreferences.jointResearch) list.push('JOINT_RESEARCH');
        if (collaborationPreferences.industryConsultancy) list.push('CONSULTANCY');
        if (collaborationPreferences.guestLectures) list.push('GUEST_LECTURE');
        if (collaborationPreferences.studentCapstoneCoAdvising) list.push('CAPSTONE');
        collaborationInterests = list;
      }

      await prisma.academicianProfile.update({
        where: { userId },
        data: {
          ...(fullName !== undefined ? { fullName } : {}),
          ...(title !== undefined || designation !== undefined ? { designation: title || designation } : {}),
          ...(officeLocation !== undefined ? { officeLocation } : {}),
          ...(advisingHours !== undefined ? { advisingHours } : {}),
          ...(bio !== undefined ? { bio } : {}),
          ...(tenuredStatus !== undefined ? { tenuredStatus } : {}),
          ...(joinedYear !== undefined ? { joinedYear } : {}),
          ...(Array.isArray(researchClusters) ? { researchInterests: researchClusters } : {}),
          ...(qualifications !== undefined ? { qualifications } : {}),
          ...(coursesTaught !== undefined ? { coursesTaught } : {}),
          collaborationInterests,
          ...(externalProfiles !== undefined ? { externalProfiles } : {}),
        },
      });

      return AcademicianController.getProfile(req, res, next);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/academician/milestones
   */
  public static async listMilestones(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const where: any = {};

      if (user?.role === UserRole.STUDENT) {
        const stu = await prisma.studentProfile.findUnique({ where: { userId: user.userId } });
        if (stu) {
          where.OR = [{ studentRoll: stu.studentId }, { studentName: stu.fullName }];
        }
      }

      const rows = await prisma.projectMilestone.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      const milestones = rows.map((m) => ({
        id: m.id,
        studentId: m.studentRoll,
        studentName: m.studentName,
        courseCode: m.courseCode,
        courseName: m.courseName,
        title: m.title,
        description: m.description,
        deliverables: Array.isArray(m.deliverables) ? m.deliverables : [],
        submittedDate: m.submittedDate,
        status: m.status,
        statusLabel: m.statusLabel,
        grade: m.grade ?? undefined,
        feedbackRemarks: m.feedbackRemarks ?? undefined,
        reviewedDate: m.reviewedDate ?? undefined,
      }));

      return res.json({ success: true, data: { milestones } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/academician/milestones
   */
  public static async createMilestone(req: Request, res: Response, next: NextFunction) {
    try {
      const college = await prisma.college.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!college) {
        return res.status(500).json({ success: false, error: { code: 'NO_COLLEGE', message: 'College missing' } });
      }

      const { studentId, studentName, courseCode, courseName, title, description, deliverables } = req.body;
      if (!title || !studentName) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Title and studentName are required' } });
      }

      const created = await prisma.projectMilestone.create({
        data: {
          collegeId: college.id,
          studentRoll: studentId || '2022CS045',
          studentName,
          courseCode: courseCode || 'CS-304',
          courseName: courseName || 'Systems Programming & Concurrency',
          title,
          description: description || '',
          deliverables: Array.isArray(deliverables) ? deliverables : [],
          submittedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          status: 'PENDING_REVIEW',
          statusLabel: 'Pending Review',
        },
      });

      return res.status(201).json({
        success: true,
        data: {
          milestone: {
            id: created.id,
            studentId: created.studentRoll,
            studentName: created.studentName,
            courseCode: created.courseCode,
            courseName: created.courseName,
            title: created.title,
            description: created.description,
            deliverables: Array.isArray(created.deliverables) ? created.deliverables : [],
            submittedDate: created.submittedDate,
            status: created.status,
            statusLabel: created.statusLabel,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/academician/milestones/:id
   */
  public static async updateMilestone(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status, grade, feedbackRemarks } = req.body;

      const existing = await prisma.projectMilestone.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Milestone not found' } });
      }

      const statusLabel =
        status === 'APPROVED'
          ? 'Approved'
          : status === 'CHANGES_REQUESTED'
          ? 'Revisions Requested'
          : 'Pending Review';
      const reviewedDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      const updated = await prisma.projectMilestone.update({
        where: { id },
        data: {
          status: status || existing.status,
          statusLabel,
          ...(grade !== undefined ? { grade: Number(grade) } : {}),
          ...(feedbackRemarks !== undefined ? { feedbackRemarks } : {}),
          reviewedDate,
        },
      });

      return res.json({
        success: true,
        data: {
          milestone: {
            id: updated.id,
            studentId: updated.studentRoll,
            studentName: updated.studentName,
            courseCode: updated.courseCode,
            courseName: updated.courseName,
            title: updated.title,
            description: updated.description,
            deliverables: Array.isArray(updated.deliverables) ? updated.deliverables : [],
            submittedDate: updated.submittedDate,
            status: updated.status,
            statusLabel: updated.statusLabel,
            grade: updated.grade ?? undefined,
            feedbackRemarks: updated.feedbackRemarks ?? undefined,
            reviewedDate: updated.reviewedDate ?? undefined,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/academician/mentorship
   */
  public static async listMentorshipLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const where: any = {};

      if (user?.role === UserRole.STUDENT) {
        const stu = await prisma.studentProfile.findUnique({ where: { userId: user.userId } });
        if (stu) {
          where.OR = [{ studentRoll: stu.studentId }, { studentName: stu.fullName }];
        }
      }

      const rows = await prisma.mentorshipLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      const logs = rows.map((l) => ({
        id: l.id,
        studentId: l.studentRoll,
        studentName: l.studentName,
        department: l.department,
        date: l.dateLabel,
        durationMinutes: l.durationMinutes,
        meetingFormat: l.meetingFormat,
        topic: l.topic,
        summary: l.summary,
        actionItems: l.actionItems,
        followUpDate: l.followUpDate ?? undefined,
        facultyName: l.facultyName,
        confidentialityLevel: l.confidentialityLevel,
      }));

      return res.json({ success: true, data: { logs } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/academician/mentorship
   */
  public static async createMentorshipLog(req: Request, res: Response, next: NextFunction) {
    try {
      const college = await prisma.college.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!college) {
        return res.status(500).json({ success: false, error: { code: 'NO_COLLEGE', message: 'College missing' } });
      }

      const acad = req.user?.userId
        ? await prisma.academicianProfile.findUnique({ where: { userId: req.user.userId } })
        : null;

      const {
        studentId,
        studentName,
        department,
        date,
        durationMinutes,
        meetingFormat,
        topic,
        summary,
        actionItems,
        followUpDate,
        facultyName,
        confidentialityLevel,
      } = req.body;

      if (!studentName || !topic || !summary) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Student, topic, and summary are required' } });
      }

      const created = await prisma.mentorshipLog.create({
        data: {
          collegeId: college.id,
          academicianId: acad?.id || null,
          studentRoll: studentId || '2022CS045',
          studentName,
          department: department || 'Computer Science & Engineering',
          dateLabel: date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          durationMinutes: Number(durationMinutes) || 30,
          meetingFormat: meetingFormat || 'IN_PERSON_OFFICE',
          topic,
          summary,
          actionItems: Array.isArray(actionItems) ? actionItems : [],
          followUpDate: followUpDate || null,
          facultyName: facultyName || acad?.fullName || 'Dr. Aris Thorne',
          confidentialityLevel: confidentialityLevel || 'STANDARD_ACADEMIC',
        },
      });

      return res.status(201).json({
        success: true,
        data: {
          log: {
            id: created.id,
            studentId: created.studentRoll,
            studentName: created.studentName,
            department: created.department,
            date: created.dateLabel,
            durationMinutes: created.durationMinutes,
            meetingFormat: created.meetingFormat,
            topic: created.topic,
            summary: created.summary,
            actionItems: created.actionItems,
            followUpDate: created.followUpDate ?? undefined,
            facultyName: created.facultyName,
            confidentialityLevel: created.confidentialityLevel,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/academician/inquiries
   */
  public static async listInquiries(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      const where: any = {};

      if (user?.role === UserRole.STUDENT) {
        const stu = await prisma.studentProfile.findUnique({ where: { userId: user.userId } });
        if (stu) {
          where.OR = [{ studentRoll: stu.studentId }, { studentName: stu.fullName }];
        }
      }

      const rows = await prisma.academicInquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      const inquiries = rows.map((i) => ({
        id: i.id,
        studentId: i.studentRoll,
        studentName: i.studentName,
        department: i.department,
        academicYear: i.academicYear,
        title: i.title,
        inquiryType: i.inquiryType,
        inquiryTypeLabel: i.inquiryTypeLabel,
        details: i.details,
        submittedDate: i.submittedDate,
        status: i.status,
        statusLabel: i.statusLabel,
        facultyRemarks: i.facultyRemarks ?? undefined,
        respondedDate: i.respondedDate ?? undefined,
      }));

      return res.json({ success: true, data: { inquiries } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/academician/inquiries/:id
   */
  public static async updateInquiry(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status, facultyRemarks } = req.body;

      const existing = await prisma.academicInquiry.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Inquiry not found' } });
      }

      const statusLabel =
        status === 'ENDORSED'
          ? 'Endorsed & Approved'
          : status === 'REJECTED'
          ? 'Action Declined'
          : 'Pending Faculty Endorsement';
      const respondedDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      const updated = await prisma.academicInquiry.update({
        where: { id },
        data: {
          status: status || existing.status,
          statusLabel,
          ...(facultyRemarks !== undefined ? { facultyRemarks } : {}),
          respondedDate,
        },
      });

      return res.json({
        success: true,
        data: {
          inquiry: {
            id: updated.id,
            studentId: updated.studentRoll,
            studentName: updated.studentName,
            department: updated.department,
            academicYear: updated.academicYear,
            title: updated.title,
            inquiryType: updated.inquiryType,
            inquiryTypeLabel: updated.inquiryTypeLabel,
            details: updated.details,
            submittedDate: updated.submittedDate,
            status: updated.status,
            statusLabel: updated.statusLabel,
            facultyRemarks: updated.facultyRemarks ?? undefined,
            respondedDate: updated.respondedDate ?? undefined,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
