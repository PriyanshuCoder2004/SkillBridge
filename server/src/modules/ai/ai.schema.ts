import { z } from 'zod';

export const careerChatSchema = z.object({
  message: z.string().min(1, 'Message is required'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        content: z.string(),
      })
    )
    .optional()
    .default([]),
  image: z
    .object({
      base64: z.string(),
      mimeType: z.string().default('image/png'),
    })
    .optional(),
});

export const skillGapSchema = z.object({
  skillId: z.string().min(1, 'Skill ID is required'),
});

export const draftQuestionSchema = z.object({
  skillId: z.string().min(1, 'Skill ID is required'),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('INTERMEDIATE'),
  subtopic: z.string().optional(),
});

export const reviewQuestionSchema = z.object({
  action: z.enum(['APPROVE', 'ARCHIVE']),
  questionText: z.string().optional(),
  options: z
    .array(
      z.object({
        id: z.string(),
        text: z.string(),
      })
    )
    .optional(),
  correctOptionId: z.string().optional(),
  explanation: z.string().optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
});
