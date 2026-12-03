export interface OpportunityMatchResult {
  isEligible: boolean;
  ineligibilityReasons: string[];
  matchScore: number; // 0 - 100 percentage
  cgpaSatisfied: boolean;
  departmentSatisfied: boolean;
  skillBreakdown: Array<{
    skillId: string;
    skillName: string;
    studentScore: number;
    requiredBenchmark: number;
    isMet: boolean;
    isRequired: boolean;
  }>;
}

export class OpportunityMatchingEngine {
  /**
   * Evaluates Two-Gate Deterministic Matching:
   * Gate 1: Hard Eligibility Gate (CGPA & Department constraint)
   * Gate 2: Weighted Skill Match Score across verified assessment scores
   */
  public static evaluateMatch(
    opportunity: {
      minCgpa: number | null;
      allowedDepartments: string[];
      requiredSkills: Array<{
        skillId: string;
        minProficiency: number;
        isRequired: boolean;
        skill: { id: string; name: string };
      }>;
    },
    student: {
      cgpa: number | null;
      department?: { code: string; name: string } | null;
      skillScores: Array<{
        skillId: string;
        score: number;
      }>;
    }
  ): OpportunityMatchResult {
    const ineligibilityReasons: string[] = [];

    // --- GATE 1: Hard Eligibility Gate ---
    let cgpaSatisfied = true;
    if (opportunity.minCgpa !== null && opportunity.minCgpa !== undefined) {
      if (student.cgpa === null || student.cgpa === undefined || student.cgpa < opportunity.minCgpa) {
        cgpaSatisfied = false;
        ineligibilityReasons.push(
          `CGPA requirement not met (Required: ${opportunity.minCgpa.toFixed(1)}, Current: ${student.cgpa ? student.cgpa.toFixed(1) : 'Not specified'})`
        );
      }
    }

    let departmentSatisfied = true;
    if (opportunity.allowedDepartments && opportunity.allowedDepartments.length > 0) {
      const studentDeptCode = student.department?.code;
      if (!studentDeptCode || !opportunity.allowedDepartments.includes(studentDeptCode)) {
        departmentSatisfied = false;
        ineligibilityReasons.push(
          `Academic department not eligible (Allowed: ${opportunity.allowedDepartments.join(', ')}, Current: ${studentDeptCode || 'Unassigned'})`
        );
      }
    }

    const isEligible = cgpaSatisfied && departmentSatisfied;

    // --- GATE 2: Advisory Skill Match Score ---
    const requiredSkills = opportunity.requiredSkills || [];
    const skillBreakdown = requiredSkills.map((req) => {
      const assessed = student.skillScores.find((s) => s.skillId === req.skillId);
      const studentScore = assessed ? assessed.score : 0;
      const isMet = studentScore >= req.minProficiency;

      return {
        skillId: req.skillId,
        skillName: req.skill.name,
        studentScore,
        requiredBenchmark: req.minProficiency,
        isMet,
        isRequired: req.isRequired,
      };
    });

    let matchScore = 0;
    if (skillBreakdown.length > 0) {
      const weightPerSkill = 1.0 / skillBreakdown.length;
      let weightedSum = 0;

      for (const item of skillBreakdown) {
        // min(100.0, (studentScore / benchmark) * 100)
        const benchmark = item.requiredBenchmark > 0 ? item.requiredBenchmark : 100;
        const skillRatio = Math.min(100.0, (item.studentScore / benchmark) * 100.0);
        weightedSum += skillRatio * weightPerSkill;
      }

      matchScore = Math.round(weightedSum);
    } else {
      // If no specific skills required, default match to 80% if eligible
      matchScore = isEligible ? 80 : 50;
    }

    return {
      isEligible,
      ineligibilityReasons,
      matchScore,
      cgpaSatisfied,
      departmentSatisfied,
      skillBreakdown,
    };
  }
}
