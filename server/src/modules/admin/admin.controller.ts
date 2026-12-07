import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma.js';
import {
  UserRole,
  UserStatus,
  VerificationStatus,
} from '@prisma/client';

export class AdminController {
  /**
   * GET /api/v1/admin/profile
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
          collegeAdminProfile: true,
        },
      });

      if (!user) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Admin user not found' } });
      }

      const prof = user.collegeAdminProfile;
      return res.json({
        success: true,
        data: {
          profile: {
            fullName: prof?.fullName || 'Institutional Administrator',
            designation: prof?.designation || 'Dean of Training & Placement / Institutional Admin',
            email: user.email,
            collegeName: user.college?.name || 'Sagar Institute Of Science & Technology',
            collegeCode: user.college?.code || 'SISTec-2026',
            academicTerm: prof?.academicTerm || 'Fall 2026',
            officePhone: prof?.officePhone || '+91 (80) 4123-9000',
            officeLocation: prof?.officeLocation || user.college?.address || 'Room 204, Administrative Block',
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/admin/profile
   */
  public static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
      }

      const {
        fullName,
        designation,
        collegeName,
        collegeCode,
        academicTerm,
        officePhone,
        officeLocation,
      } = req.body;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { college: true, collegeAdminProfile: true },
      });

      if (!user) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Admin user not found' } });
      }

      const updatedAdmin = await prisma.collegeAdminProfile.upsert({
        where: { userId },
        update: {
          ...(fullName !== undefined ? { fullName } : {}),
          ...(designation !== undefined ? { designation } : {}),
          ...(officePhone !== undefined ? { officePhone } : {}),
          ...(officeLocation !== undefined ? { officeLocation } : {}),
          ...(academicTerm !== undefined ? { academicTerm } : {}),
        },
        create: {
          userId,
          fullName: fullName || 'Institutional Administrator',
          designation: designation || 'Dean of Training & Placement',
          officePhone: officePhone || null,
          officeLocation: officeLocation || null,
          academicTerm: academicTerm || 'Fall 2026',
        },
      });

      let updatedCollege = user.college;
      if (collegeName !== undefined || collegeCode !== undefined || officeLocation !== undefined) {
        updatedCollege = await prisma.college.update({
          where: { id: user.collegeId },
          data: {
            ...(collegeName ? { name: collegeName } : {}),
            ...(collegeCode ? { code: collegeCode } : {}),
            ...(officeLocation ? { address: officeLocation } : {}),
          },
        });
      }

      return res.json({
        success: true,
        data: {
          profile: {
            fullName: updatedAdmin.fullName,
            designation: updatedAdmin.designation,
            email: user.email,
            collegeName: updatedCollege.name,
            collegeCode: updatedCollege.code,
            academicTerm: updatedAdmin.academicTerm || 'Fall 2026',
            officePhone: updatedAdmin.officePhone || '',
            officeLocation: updatedAdmin.officeLocation || updatedCollege.address || '',
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/users
   */
  public static async listUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await prisma.user.findMany({
        include: {
          college: { select: { name: true } },
          studentProfile: { include: { department: { select: { name: true } } } },
          academicianProfile: { include: { department: { select: { name: true } } } },
          companyProfile: true,
          collegeAdminProfile: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      const mapped = users.map((u) => {
        const joinedDate = u.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        if (u.role === UserRole.STUDENT) {
          return {
            id: u.id,
            name: u.studentProfile?.fullName || u.email.split('@')[0],
            email: u.email,
            role: 'STUDENT' as const,
            roleLabel: 'Undergraduate Student',
            departmentOrCompany: u.studentProfile?.department?.name || 'Computer Science & Engineering',
            codeOrId: u.studentProfile?.studentId || 'PENDING-ID',
            status: u.status,
            joinedDate,
            phone: undefined,
          };
        }
        if (u.role === UserRole.ACADEMICIAN) {
          return {
            id: u.id,
            name: u.academicianProfile?.fullName || u.email.split('@')[0],
            email: u.email,
            role: 'ACADEMICIAN' as const,
            roleLabel: u.academicianProfile?.designation || 'Academic Faculty',
            departmentOrCompany: u.academicianProfile?.department?.name || 'Computer Science & Engineering',
            codeOrId: u.academicianProfile?.employeeId || 'FAC-001',
            status: u.status,
            joinedDate,
            phone: undefined,
          };
        }
        if (u.role === UserRole.COMPANY) {
          return {
            id: u.id,
            name: u.companyProfile?.recruiterName || u.companyProfile?.companyName || u.email.split('@')[0],
            email: u.email,
            role: 'COMPANY' as const,
            roleLabel: 'Industry Recruiter',
            departmentOrCompany: u.companyProfile?.companyName || 'Corporate Partner',
            codeOrId: `CMP-${u.id.slice(0, 6).toUpperCase()}`,
            status: u.status,
            joinedDate,
            phone: u.companyProfile?.recruiterPhone || undefined,
          };
        }
        return {
          id: u.id,
          name: u.collegeAdminProfile?.fullName || u.email.split('@')[0],
          email: u.email,
          role: 'COLLEGE_ADMIN' as const,
          roleLabel: u.collegeAdminProfile?.designation || 'Institutional Admin',
          departmentOrCompany: u.college?.name || 'Training & Placement Cell',
          codeOrId: `ADM-${u.id.slice(0, 6).toUpperCase()}`,
          status: u.status,
          joinedDate,
          phone: u.collegeAdminProfile?.officePhone || undefined,
        };
      });

      return res.json({ success: true, data: { users: mapped } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/admin/users
   */
  public static async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, role, roleLabel, departmentOrCompany, codeOrId, status, phone } = req.body;
      if (!email || !name || !role) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Name, email, and role are required' } });
      }

      const existing = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
      if (existing) {
        return res.status(409).json({ success: false, error: { code: 'EMAIL_EXISTS', message: 'A user with this email already exists' } });
      }

      const college = await prisma.college.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!college) {
        return res.status(500).json({ success: false, error: { code: 'NO_COLLEGE', message: 'College configuration missing' } });
      }

      const depts = await prisma.department.findMany({ where: { collegeId: college.id } });
      const matchedDept =
        depts.find((d) => d.name.toLowerCase().includes(String(departmentOrCompany || '').toLowerCase())) ||
        depts[0];

      const passwordHash = await bcrypt.hash('SkillBridge@2026!', 10);
      const userRole: UserRole =
        role === 'ACADEMICIAN'
          ? UserRole.ACADEMICIAN
          : role === 'COMPANY'
          ? UserRole.COMPANY
          : role === 'COLLEGE_ADMIN'
          ? UserRole.COLLEGE_ADMIN
          : UserRole.STUDENT;

      const userStatus: UserStatus =
        status === 'SUSPENDED'
          ? UserStatus.SUSPENDED
          : status === 'PENDING_APPROVAL'
          ? UserStatus.PENDING_APPROVAL
          : UserStatus.ACTIVE;

      const created = await prisma.user.create({
        data: {
          collegeId: college.id,
          email: String(email).toLowerCase(),
          passwordHash,
          role: userRole,
          status: userStatus,
          isEmailVerified: true,
          ...(userRole === UserRole.STUDENT && matchedDept
            ? {
                studentProfile: {
                  create: {
                    departmentId: matchedDept.id,
                    studentId: codeOrId || `2026CS${Math.floor(100 + Math.random() * 899)}`,
                    fullName: name,
                    batchYear: 2026,
                    cgpa: 7.5,
                    readinessScore: 50,
                    isProfileComplete: true,
                  },
                },
              }
            : {}),
          ...(userRole === UserRole.ACADEMICIAN && matchedDept
            ? {
                academicianProfile: {
                  create: {
                    departmentId: matchedDept.id,
                    employeeId: codeOrId || `FAC-${Math.floor(1000 + Math.random() * 8999)}`,
                    fullName: name,
                    designation: roleLabel || 'Assistant Professor',
                  },
                },
              }
            : {}),
          ...(userRole === UserRole.COMPANY
            ? {
                companyProfile: {
                  create: {
                    companyName: departmentOrCompany || `${name} Tech`,
                    industrySector: 'Technology & Engineering',
                    websiteUrl: 'https://partner.skillbridge.edu',
                    recruiterName: name,
                    recruiterPhone: phone || null,
                    headquarters: 'Campus Partner Hub',
                    verificationStatus: VerificationStatus.APPROVED,
                    verifiedAt: new Date(),
                  },
                },
              }
            : {}),
          ...(userRole === UserRole.COLLEGE_ADMIN
            ? {
                collegeAdminProfile: {
                  create: {
                    fullName: name,
                    designation: roleLabel || 'Placement Coordinator',
                    officePhone: phone || null,
                  },
                },
              }
            : {}),
        },
      });

      if (req.user?.userId) {
        await prisma.auditLog.create({
          data: {
            collegeId: college.id,
            actorId: req.user.userId,
            action: 'ADMIN_CREATE_USER',
            targetType: 'User',
            targetId: created.id,
            metadata: { email: created.email, role: created.role },
          },
        });
      }

      return res.status(201).json({
        success: true,
        data: {
          user: {
            id: created.id,
            name,
            email: created.email,
            role: created.role,
            roleLabel: roleLabel || created.role,
            departmentOrCompany: departmentOrCompany || college.name,
            codeOrId: codeOrId || created.id.slice(0, 8).toUpperCase(),
            status: created.status,
            joinedDate: created.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            phone,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/admin/users/:id/status
   */
  public static async updateUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const target = await prisma.user.findUnique({ where: { id } });
      if (!target) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'User not found' } });
      }

      const nextStatus: UserStatus =
        status === 'SUSPENDED'
          ? UserStatus.SUSPENDED
          : status === 'PENDING_APPROVAL'
          ? UserStatus.PENDING_APPROVAL
          : status === 'ACTIVE'
          ? UserStatus.ACTIVE
          : target.status === UserStatus.ACTIVE
          ? UserStatus.SUSPENDED
          : UserStatus.ACTIVE;

      const updated = await prisma.user.update({
        where: { id },
        data: { status: nextStatus },
      });

      if (req.user?.userId) {
        await prisma.auditLog.create({
          data: {
            collegeId: updated.collegeId,
            actorId: req.user.userId,
            action: 'ADMIN_UPDATE_USER_STATUS',
            targetType: 'User',
            targetId: updated.id,
            metadata: { from: target.status, to: updated.status },
          },
        });
      }

      return res.json({ success: true, data: { id: updated.id, status: updated.status } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/admin/users/:id
   */
  public static async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (id === req.user?.userId) {
        return res.status(400).json({ success: false, error: { code: 'SELF_DELETE_BLOCKED', message: 'Cannot delete the currently logged-in administrator' } });
      }

      const existing = await prisma.user.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'User not found' } });
      }

      await prisma.user.delete({ where: { id } });
      return res.json({ success: true, data: { deletedId: id } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/partners
   */
  public static async listPartners(_req: Request, res: Response, next: NextFunction) {
    try {
      const partners = await prisma.companyProfile.findMany({
        include: {
          user: { select: { email: true, status: true } },
          _count: { select: { opportunities: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      const mapped = partners.map((p, idx) => {
        const uiStatus =
          p.verificationStatus === VerificationStatus.APPROVED
            ? ('ACTIVE' as const)
            : p.verificationStatus === VerificationStatus.REJECTED
            ? ('CHANGES_REQUESTED' as const)
            : ('PENDING' as const);
        const statusLabel =
          uiStatus === 'ACTIVE'
            ? 'Active Partner'
            : uiStatus === 'CHANGES_REQUESTED'
            ? 'Changes Requested'
            : 'Pending Review';
        const submittedDate = p.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const ref = `PRT-2026-${String(idx + 41).padStart(3, '0')}`;

        return {
          id: p.id,
          name: p.companyName,
          ref,
          sector: p.industrySector,
          status: uiStatus,
          statusLabel,
          contactName: p.recruiterName,
          contactTitle: 'University Talent Partner',
          contactEmail: p.user?.email || '',
          contactPhone: p.recruiterPhone || '+91 (80) 4123-0000',
          location: p.headquarters,
          website: p.websiteUrl,
          postingsCount: p._count.opportunities,
          submittedDate,
          bio: p.verificationNotes || `${p.companyName} is an industry partner collaborating on campus placements and internships in ${p.industrySector}.`,
          documents: [
            {
              name: `${p.companyName.replace(/\s+/g, '_')}_Affiliation_Dossier.pdf`,
              size: '1.4 MB',
              date: submittedDate,
            },
          ],
        };
      });

      return res.json({ success: true, data: { partners: mapped } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/admin/partners
   */
  public static async createPartner(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, sector, status, contactName, contactEmail, contactPhone, location, website, bio } = req.body;
      if (!name || !contactEmail || !contactName) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Company name, contact name, and email are required' } });
      }

      const existing = await prisma.user.findUnique({ where: { email: String(contactEmail).toLowerCase() } });
      if (existing) {
        return res.status(409).json({ success: false, error: { code: 'EMAIL_EXISTS', message: 'A partner account with this email already exists' } });
      }

      const college = await prisma.college.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!college) {
        return res.status(500).json({ success: false, error: { code: 'NO_COLLEGE', message: 'College missing' } });
      }

      const passwordHash = await bcrypt.hash('Recruiter@2026!', 10);
      const vStatus: VerificationStatus =
        status === 'ACTIVE' || status === 'APPROVED'
          ? VerificationStatus.APPROVED
          : status === 'CHANGES_REQUESTED' || status === 'REJECTED'
          ? VerificationStatus.REJECTED
          : VerificationStatus.PENDING;

      const user = await prisma.user.create({
        data: {
          collegeId: college.id,
          email: String(contactEmail).toLowerCase(),
          passwordHash,
          role: UserRole.COMPANY,
          status: UserStatus.ACTIVE,
          isEmailVerified: true,
          companyProfile: {
            create: {
              companyName: name,
              industrySector: sector || 'Technology & Engineering',
              websiteUrl: website || 'https://partner.skillbridge.edu',
              recruiterName: contactName,
              recruiterPhone: contactPhone || null,
              headquarters: location || 'Bengaluru, India',
              verificationStatus: vStatus,
              verificationNotes: bio || null,
              verifiedAt: vStatus === VerificationStatus.APPROVED ? new Date() : null,
            },
          },
        },
        include: { companyProfile: true },
      });

      return res.status(201).json({
        success: true,
        data: { partner: user.companyProfile },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/admin/partners/:id/status
   */
  public static async updatePartnerStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;

      const existing = await prisma.companyProfile.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Partner company not found' } });
      }

      const vStatus: VerificationStatus =
        status === 'ACTIVE' || status === 'APPROVED'
          ? VerificationStatus.APPROVED
          : status === 'CHANGES_REQUESTED' || status === 'REJECTED'
          ? VerificationStatus.REJECTED
          : VerificationStatus.PENDING;

      const updated = await prisma.companyProfile.update({
        where: { id },
        data: {
          verificationStatus: vStatus,
          verifiedById: req.user?.userId || existing.verifiedById,
          verifiedAt: vStatus === VerificationStatus.APPROVED ? new Date() : existing.verifiedAt,
          ...(notes ? { verificationNotes: notes } : {}),
        },
      });

      return res.json({ success: true, data: { partner: updated } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/admin/applications/:id/clearance
   */
  public static async updateTpoClearance(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { clearance, remarks } = req.body;

      const existing = await prisma.application.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Application not found' } });
      }

      const updated = await prisma.application.update({
        where: { id },
        data: {
          tpoClearance: clearance || 'CLEARED',
          ...(remarks !== undefined ? { tpoRemarks: remarks } : {}),
        },
      });

      return res.json({ success: true, data: { application: updated } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/admin/analytics
   */
  public static async getAnalytics(_req: Request, res: Response, next: NextFunction) {
    try {
      const [students, skills, opportunities, applications, companies] = await Promise.all([
        prisma.studentProfile.findMany({
          include: { department: { select: { name: true, code: true } } },
        }),
        prisma.skill.findMany({
          include: {
            studentScores: true,
          },
        }),
        prisma.opportunity.findMany({ select: { status: true } }),
        prisma.application.findMany({ select: { status: true } }),
        prisma.companyProfile.findMany({ select: { verificationStatus: true } }),
      ]);

      const skillGapData = skills
        .filter((s) => s.studentScores.length > 0)
        .map((s) => {
          const avg = Math.round(
            s.studentScores.reduce((acc, sc) => acc + sc.score, 0) / s.studentScores.length
          );
          const benchmark = 72;
          return {
            skill: s.name,
            assessed: avg,
            benchmark,
            gap: avg - benchmark,
            dept: 'Institutional Cohort',
          };
        })
        .sort((a, b) => b.assessed - a.assessed);

      return res.json({
        success: true,
        data: {
          totalStudents: students.length,
          totalOpportunities: opportunities.length,
          totalApplications: applications.length,
          approvedPartners: companies.filter((c) => c.verificationStatus === VerificationStatus.APPROVED).length,
          skillGapData,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
