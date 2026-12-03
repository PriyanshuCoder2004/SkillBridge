import { prisma } from '../../config/prisma.js';

export interface ReadinessCalculationResult {
  overallScore: number;
  milestoneBand: 'Advanced Milestone' | 'Intermediate Milestone' | 'Developing Milestone' | 'Introductory Milestone';
  milestoneColor: string;
  disclaimer: string;
  breakdown: {
    skillScore: number;
    assessmentParticipation: number;
    profileCompleteness: number;
    verifiedPortfolio: number;
    weights: {
      skill: number;
      assessment: number;
      profile: number;
      portfolio: number;
    };
  };
  targetRole: {
    id: string;
    title: string;
    description: string;
  } | null;
  skillGaps: Array<{
    skillId: string;
    skillName: string;
    category: string;
    currentScore: number;
    benchmarkScore: number;
    gap: number;
    status: 'Meets Benchmark' | 'Active Gap';
  }>;
}

export class ReadinessService {
  public static async calculateStudentReadiness(studentId: string): Promise<ReadinessCalculationResult> {
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentId },
      include: {
        targetRole: {
          include: {
            requirements: {
              include: {
                skill: {
                  include: {
                    category: true,
                  },
                },
              },
            },
          },
        },
        skillScores: {
          include: {
            skill: true,
          },
        },
        selfReportedSkills: true,
        assessmentAttempts: {
          where: { status: 'SUBMITTED' },
        },
        portfolioItems: {
          where: { isVerified: true },
        },
      },
    });

    if (!student) {
      throw new Error('Student profile not found');
    }

    // 1. Skill Benchmark Score (S_skill, 50% weight)
    let sSkill = 0;
    const skillGaps: ReadinessCalculationResult['skillGaps'] = [];

    // Helper for intelligent skill alias matching (taking highest score among matching competencies)
    const resolveSkillScore = (
      reqSkill: { id: string; name: string },
      skillScores: Array<{ skillId: string; score: number; skill: { name: string } }>
    ): number => {
      const reqLower = reqSkill.name.toLowerCase().trim();
      let maxScore = 0;

      for (const sc of skillScores) {
        if (!sc.score || sc.score <= 0) continue;
        if (sc.skillId === reqSkill.id) {
          if (sc.score > maxScore) maxScore = sc.score;
          continue;
        }
        const scLower = sc.skill.name.toLowerCase().trim();
        if (scLower === reqLower) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('node') && scLower.includes('node')) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('postgres') && scLower.includes('postgres')) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('docker') && scLower.includes('docker')) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('react') && scLower.includes('react')) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('redis') && scLower.includes('redis')) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if ((reqLower.includes('dsa') || reqLower.includes('data structure')) && (scLower.includes('dsa') || scLower.includes('data structure'))) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('dbms') && (scLower.includes('dbms') || scLower.includes('sql') || scLower.includes('postgres'))) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('linux') && scLower.includes('linux')) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('api') && scLower.includes('api')) {
          if (sc.score > maxScore) maxScore = sc.score;
        } else if (reqLower.includes('python') && scLower.includes('python')) {
          if (sc.score > maxScore) maxScore = sc.score;
        }
      }

      return maxScore;
    };

    if (student.targetRole && student.targetRole.requirements.length > 0) {
      let totalWeightedScore = 0;
      let totalWeight = 0;

      for (const req of student.targetRole.requirements) {
        const currentScore = resolveSkillScore(req.skill, student.skillScores);
        const benchmark = req.benchmarkScore;
        const gap = Math.max(0, Math.round((benchmark - currentScore) * 10) / 10);

        skillGaps.push({
          skillId: req.skillId,
          skillName: req.skill.name,
          category: req.skill.category.name,
          currentScore,
          benchmarkScore: benchmark,
          gap,
          status: gap === 0 ? 'Meets Benchmark' : 'Active Gap',
        });

        // Ratio of current score to benchmark, normalized to 100
        const normalizedRatio = Math.min(100, (currentScore / (benchmark || 100)) * 100);
        totalWeightedScore += normalizedRatio * req.weight;
        totalWeight += req.weight;
      }

      const roleRequirementScore = totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 0;
      
      // Calculate broader engineering core competencies across all assessed skills
      const positiveScores = student.skillScores.filter((s) => s.score > 0);
      const coreAvg = positiveScores.length > 0
        ? Math.round(positiveScores.reduce((acc, sc) => acc + sc.score, 0) / positiveScores.length)
        : roleRequirementScore;

      // 70% Target Role Alignment + 30% Foundational Core Engineering (DSA, OS, DBMS, Networks)
      sSkill = Math.round(0.7 * roleRequirementScore + 0.3 * coreAvg);
    } else if (student.skillScores.length > 0) {
      // If no target role set yet, average available skill scores
      const positiveScores = student.skillScores.filter((s) => s.score > 0);
      sSkill = positiveScores.length > 0
        ? Math.round(positiveScores.reduce((acc, sc) => acc + sc.score, 0) / positiveScores.length)
        : 0;
    }

    // 2. Assessment Participation & Performance Score (S_assess, 25% weight)
    // Deduplicate by assessmentId (keeping latest submitted score per module) so retaking
    // the same test updates its score instead of inflating participation count.
    const latestByAssessment = new Map<string, { score: number; completedAt: number }>();
    for (const att of student.assessmentAttempts) {
      const completedTs = att.completedAt ? new Date(att.completedAt).getTime() : 0;
      const existing = latestByAssessment.get(att.assessmentId);
      if (!existing || completedTs >= existing.completedAt) {
        latestByAssessment.set(att.assessmentId, {
          score: att.totalScore ?? 0,
          completedAt: completedTs,
        });
      }
    }
    const uniqueCompletedCount = latestByAssessment.size;
    const trackCoverage = Math.min(100, Math.round((uniqueCompletedCount / 3) * 100));
    const avgAssessmentScore =
      uniqueCompletedCount > 0
        ? Array.from(latestByAssessment.values()).reduce((sum, item) => sum + item.score, 0) / uniqueCompletedCount
        : 0;
    // Blend track coverage (55%) + diagnostic performance across completed tracks (45%)
    // so every newly completed test (or improved retake score) dynamically updates placement readiness.
    const sAssess =
      uniqueCompletedCount > 0
        ? Math.min(100, Math.round(0.55 * trackCoverage + 0.45 * avgAssessmentScore))
        : 0;

    // 3. Profile Completeness Score (S_profile, 15% weight)
    // 5 criteria, 20 pts each: bio, targetRole, department & batch, selfReportedSkills, cgpa
    let profilePts = 0;
    if (student.bio && student.bio.trim().length > 10) profilePts += 20;
    if (student.targetRoleId) profilePts += 20;
    if (student.departmentId && student.batchYear) profilePts += 20;
    if (student.selfReportedSkills.length > 0) profilePts += 20;
    if (student.cgpa && student.cgpa > 0) profilePts += 20;
    const sProfile = profilePts;

    // 4. Verified Portfolio Items Score (S_port, 10% weight)
    // Each verified item is 50 pts, capped at 100
    const verifiedCount = student.portfolioItems.length;
    const sPort = Math.min(100, verifiedCount * 50);

    // Final Normalized Readiness Formula:
    // (0.50 * S_skill) + (0.25 * S_assess) + (0.15 * S_profile) + (0.10 * S_port)
    const rawReadiness = 0.5 * sSkill + 0.25 * sAssess + 0.15 * sProfile + 0.1 * sPort;
    const overallScore = Math.max(10, Math.min(100, Math.round(rawReadiness * 10) / 10));

    // Milestone Bands
    let milestoneBand: ReadinessCalculationResult['milestoneBand'] = 'Introductory Milestone';
    let milestoneColor = '#8c909f';

    if (overallScore >= 80) {
      milestoneBand = 'Advanced Milestone';
      milestoneColor = '#4fdbc8';
    } else if (overallScore >= 60) {
      milestoneBand = 'Intermediate Milestone';
      milestoneColor = '#4d8eff';
    } else if (overallScore >= 40) {
      milestoneBand = 'Developing Milestone';
      milestoneColor = '#f59e0b';
    }

    // Persist updated readiness score on student profile
    await prisma.studentProfile.update({
      where: { id: student.id },
      data: {
        readinessScore: overallScore,
        isProfileComplete: sProfile >= 80,
      },
    });

    return {
      overallScore,
      milestoneBand,
      milestoneColor,
      disclaimer: 'Formative advisory metric; does not predict hiring or guarantee employment.',
      breakdown: {
        skillScore: sSkill,
        assessmentParticipation: sAssess,
        profileCompleteness: sProfile,
        verifiedPortfolio: sPort,
        weights: {
          skill: 0.5,
          assessment: 0.25,
          profile: 0.15,
          portfolio: 0.1,
        },
      },
      targetRole: student.targetRole
        ? {
            id: student.targetRole.id,
            title: student.targetRole.title,
            description: student.targetRole.description,
          }
        : null,
      skillGaps,
    };
  }
}
