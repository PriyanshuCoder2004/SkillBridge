import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import { ReadinessService } from './readiness.service.js';
import { z } from 'zod';
import { ProficiencyLevel, LearningStatus } from '@prisma/client';

const updateProfileSchema = z.object({
  fullName: z.string().min(1).max(100).optional(),
  studentId: z.string().min(1).max(50).optional(),
  batchYear: z.number().int().optional(),
  departmentId: z.string().uuid().optional(),
  bio: z.string().max(1000).optional(),
  cgpa: z.number().min(0).max(10).optional(),
  targetRoleId: z.string().uuid().optional().nullable(),
  selfReportedSkills: z
    .array(
      z.object({
        skillId: z.string().uuid(),
        proficiencyLevel: z.nativeEnum(ProficiencyLevel).default(ProficiencyLevel.BEGINNER),
      })
    )
    .optional(),
});

const updateProgressSchema = z.object({
  resourceId: z.string().uuid(),
  status: z.nativeEnum(LearningStatus),
});

export class StudentController {
  private static async getStudentId(userId?: string): Promise<string | null> {
    if (!userId) return null;
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    return student?.id || null;
  }

  public static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = await StudentController.getStudentId(req.user?.userId);
      if (!studentId) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Student profile not found.' },
        });
      }

      const profile = await prisma.studentProfile.findUnique({
        where: { id: studentId },
        include: {
          user: {
            select: { id: true, email: true, status: true, isEmailVerified: true, createdAt: true },
          },
          department: true,
          targetRole: {
            include: {
              requirements: {
                include: {
                  skill: {
                    include: { category: true },
                  },
                },
              },
            },
          },
          selfReportedSkills: {
            include: {
              skill: {
                include: { category: true },
              },
            },
          },
          skillScores: {
            include: {
              skill: {
                include: { category: true },
              },
            },
            orderBy: { score: 'desc' },
          },
          assessmentAttempts: {
            include: {
              assessment: {
                select: { id: true, title: true, durationMinutes: true },
              },
              skillScores: {
                include: { skill: true },
              },
            },
            orderBy: [
              { completedAt: { sort: 'desc', nulls: 'last' } },
              { startedAt: 'desc' },
            ],
          },
          portfolioItems: {
            orderBy: { createdAt: 'desc' },
          },
          documents: true,
        },
      });

      return res.json({
        success: true,
        data: { profile },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = await StudentController.getStudentId(req.user?.userId);
      if (!studentId) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Student profile not found.' },
        });
      }

      const data = updateProfileSchema.parse(req.body);

      // Perform updates in transaction
      await prisma.$transaction(async (tx) => {
        await tx.studentProfile.update({
          where: { id: studentId },
          data: {
            fullName: data.fullName !== undefined ? data.fullName : undefined,
            studentId: data.studentId !== undefined ? data.studentId : undefined,
            batchYear: data.batchYear !== undefined ? data.batchYear : undefined,
            departmentId: data.departmentId !== undefined ? data.departmentId : undefined,
            bio: data.bio !== undefined ? data.bio : undefined,
            cgpa: data.cgpa !== undefined ? data.cgpa : undefined,
            targetRoleId: data.targetRoleId !== undefined ? data.targetRoleId : undefined,
          },
        });

        if (data.selfReportedSkills) {
          // Remove existing self-reported skills
          await tx.studentSelfReportedSkill.deleteMany({
            where: { studentId },
          });

          // Insert newly selected skills
          if (data.selfReportedSkills.length > 0) {
            await tx.studentSelfReportedSkill.createMany({
              data: data.selfReportedSkills.map((s) => ({
                studentId,
                skillId: s.skillId,
                proficiencyLevel: s.proficiencyLevel,
              })),
            });
          }
        }
      });

      // Recalculate deterministic readiness
      const readiness = await ReadinessService.calculateStudentReadiness(studentId);

      return res.json({
        success: true,
        message: 'Profile updated successfully.',
        data: { readiness },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getReadiness(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = await StudentController.getStudentId(req.user?.userId);
      if (!studentId) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Student profile not found.' },
        });
      }

      const readiness = await ReadinessService.calculateStudentReadiness(studentId);

      return res.json({
        success: true,
        data: { readiness },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getLearningRoadmap(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = await StudentController.getStudentId(req.user?.userId);
      if (!studentId) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Student profile not found.' },
        });
      }

      // Calculate current readiness and skill gaps
      const readiness = await ReadinessService.calculateStudentReadiness(studentId);
      const gapSkillIds = readiness.skillGaps.map((g) => g.skillId);

      // Find all learning resources mapped to these skills
      const resources = await prisma.learningResource.findMany({
        where: {
          isActive: true,
          skillMappings: {
            some: {
              skillId: { in: gapSkillIds },
            },
          },
        },
        include: {
          skillMappings: {
            include: {
              skill: true,
            },
          },
          progress: {
            where: { studentId },
          },
        },
        orderBy: { title: 'asc' },
      });

      // Format resources with mapped gap info and progress status
      const roadmapItems = resources.map((r) => {
        const studentProgress = r.progress[0]?.status || LearningStatus.NOT_STARTED;
        const mappedSkills = r.skillMappings.map((sm) => sm.skill.name);
        const mappedGap = readiness.skillGaps.find((g) =>
          r.skillMappings.some((sm) => sm.skillId === g.skillId)
        );

        return {
          id: r.id,
          title: r.title,
          description: r.description,
          url: r.url,
          provider: r.provider,
          type: r.type,
          difficulty: r.difficulty,
          estimatedHours: r.estimatedHours,
          status: studentProgress,
          mappedSkills,
          targetSkillName: mappedGap?.skillName || mappedSkills[0] || 'General',
          currentScore: mappedGap?.currentScore ?? 0,
          benchmarkScore: mappedGap?.benchmarkScore ?? 80,
          gap: mappedGap?.gap ?? 0,
        };
      });

      return res.json({
        success: true,
        data: {
          overallReadiness: readiness.overallScore,
          milestoneBand: readiness.milestoneBand,
          targetRole: readiness.targetRole,
          skillGaps: readiness.skillGaps,
          roadmap: roadmapItems,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateLearningProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = await StudentController.getStudentId(req.user?.userId);
      if (!studentId) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Student profile not found.' },
        });
      }

      const { resourceId, status } = updateProgressSchema.parse(req.body);

      const progress = await prisma.studentLearningProgress.upsert({
        where: {
          studentId_resourceId: {
            studentId,
            resourceId,
          },
        },
        update: {
          status,
          completedAt: status === LearningStatus.COMPLETED ? new Date() : null,
        },
        create: {
          studentId,
          resourceId,
          status,
          completedAt: status === LearningStatus.COMPLETED ? new Date() : null,
        },
      });

      return res.json({
        success: true,
        message: 'Learning progress updated.',
        data: { progress },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all students with live placement readiness and milestone bands for institutional sync
   * Accessible by: COLLEGE_ADMIN, ACADEMICIAN, STUDENT
   */
  public static async getCohortStudents(req: Request, res: Response, next: NextFunction) {
    try {
      const students = await prisma.studentProfile.findMany({
        include: {
          department: true,
          targetRole: true,
          skillScores: {
            include: {
              skill: true,
            },
            orderBy: {
              score: 'desc',
            },
          },
          assessmentAttempts: {
            where: {
              status: 'SUBMITTED',
            },
            orderBy: {
              completedAt: 'desc',
            },
            take: 1,
          },
        },
        orderBy: {
          readinessScore: 'desc',
        },
      });

      const mappedStudents = students.map((s) => {
        const score = Math.round(s.readinessScore * 10) / 10;
        let readinessBand: 'Advanced Milestone' | 'Intermediate Milestone' | 'Developing Milestone' | 'Introductory Milestone' = 'Introductory Milestone';
        if (score >= 80) readinessBand = 'Advanced Milestone';
        else if (score >= 60) readinessBand = 'Intermediate Milestone';
        else if (score >= 40) readinessBand = 'Developing Milestone';

        const lastAttemptDate = s.assessmentAttempts[0]?.completedAt
          ? new Date(s.assessmentAttempts[0].completedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
          : 'Oct 28, 2026';

        const topSkills = s.skillScores.slice(0, 4).map((sk) => ({
          name: sk.skill.name,
          score: Math.round(sk.score),
        }));

        const initials = s.fullName
          .trim()
          .split(/\s+/)
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);

        return {
          id: s.id,
          studentId: s.studentId,
          fullName: s.fullName,
          avatarInitials: initials,
          department: s.department?.name || 'Computer Science & Engineering',
          academicYear: '3rd Year B.Tech',
          cgpa: s.cgpa || 7.8,
          targetRole: s.targetRole?.title || 'Junior Full-Stack Software Engineer',
          readinessScore: score,
          readinessBand,
          lastAssessmentDate: lastAttemptDate,
          topSkills,
          attemptsCount: s.assessmentAttempts.length,
        };
      });

      const cohortAvg = mappedStudents.length > 0
        ? Math.round((mappedStudents.reduce((acc, curr) => acc + curr.readinessScore, 0) / mappedStudents.length) * 10) / 10
        : 78.0;

      return res.json({
        success: true,
        data: {
          students: mappedStudents,
          cohortAverageReadiness: cohortAvg,
          totalCount: mappedStudents.length,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
