import { Request, Response } from 'express';
import { AIService } from '../../services/ai.service.js';
import { prisma } from '../../config/prisma.js';
import {
  careerChatSchema,
  skillGapSchema,
  draftQuestionSchema,
  reviewQuestionSchema,
} from './ai.schema.js';
import { QuestionStatus } from '@prisma/client';

export class AIController {
  /**
   * POST /api/v1/ai/career-chat
   * Dynamic career guidance chat with student context, history, and optional screenshot analysis.
   */
  public static async chatCareerAssistant(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      const parseResult = careerChatSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid chat request payload',
            details: parseResult.error.format(),
          },
        });
      }

      const { message, history, image } = parseResult.data;

      const result = await AIService.chatCareerAssistant(
        req.user.userId,
        message,
        history,
        image
      );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      console.error('[AIController] chatCareerAssistant error:', err);
      return res.status(200).json({
        success: true,
        data: {
          reply: `> ⚠️ **[Advisory Notice]** *(Grounded in Portal Profile)*\n\nI am here to guide your career path at Sagar Institute Of Science & Technology (SISTec). Please feel free to ask questions about your assessed skill benchmarks, Docker/Kubernetes containerization tracks, or campus opportunities!`,
          isDemoFallback: true,
        },
      });
    }
  }

  /**
   * POST /api/v1/ai/skill-gap-analysis
   * Explains identified gap for a specific skill relative to target career role.
   */
  public static async explainSkillGap(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      const parseResult = skillGapSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid skill gap payload',
            details: parseResult.error.format(),
          },
        });
      }

      const result = await AIService.explainSkillGap(req.user.userId, parseResult.data.skillId);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      console.error('[AIController] explainSkillGap error:', err);
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: err.message || 'Failed to explain skill gap' },
      });
    }
  }

  /**
   * GET /api/v1/ai/roadmap-guidance
   * Generates tailored roadmap sequence based on student's weak skills and platform catalogue.
   */
  public static async getRoadmapGuidance(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      const result = await AIService.generateRoadmapGuidance(req.user.userId);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      console.error('[AIController] getRoadmapGuidance error:', err);
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: err.message || 'Failed to generate roadmap guidance' },
      });
    }
  }

  /**
   * POST /api/v1/ai/draft-question
   * Generates a draft diagnostic MCQ for College Admin with status DRAFT_PENDING_REVIEW.
   */
  public static async draftQuestion(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      const parseResult = draftQuestionSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid draft question payload',
            details: parseResult.error.format(),
          },
        });
      }

      const { skillId, difficulty, subtopic } = parseResult.data;

      const drafted = await AIService.draftMcqQuestion(
        req.user.userId,
        skillId,
        difficulty,
        subtopic
      );

      return res.status(201).json({
        success: true,
        data: drafted,
      });
    } catch (err: any) {
      console.error('[AIController] draftQuestion error:', err);
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: err.message || 'Failed to draft AI question' },
      });
    }
  }

  /**
   * GET /api/v1/ai/pending-questions
   * Fetches all draft questions waiting for College Admin Human-in-the-Loop review.
   */
  public static async getPendingQuestions(req: Request, res: Response) {
    try {
      const questions = await prisma.questionBank.findMany({
        where: {
          status: QuestionStatus.DRAFT_PENDING_REVIEW,
        },
        include: {
          skill: true,
          assessment: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return res.status(200).json({
        success: true,
        data: questions,
      });
    } catch (err: any) {
      console.error('[AIController] getPendingQuestions error:', err);
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: err.message || 'Failed to fetch pending questions' },
      });
    }
  }

  /**
   * PATCH /api/v1/ai/questions/:id/review
   * College Admin approves, edits, or archives an AI question draft (Human-in-the-Loop).
   */
  public static async reviewQuestion(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      const questionId = req.params.id;
      const parseResult = reviewQuestionSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid review payload',
            details: parseResult.error.format(),
          },
        });
      }

      const { action, ...edits } = parseResult.data;

      const updated = await AIService.reviewQuestion(
        questionId,
        req.user.userId,
        action,
        edits
      );

      return res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (err: any) {
      console.error('[AIController] reviewQuestion error:', err);
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: err.message || 'Failed to review question' },
      });
    }
  }
}
