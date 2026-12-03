import { z } from 'zod';

export const submitAssessmentSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().min(1, 'Valid question ID required'),
      selectedOptionId: z.string().min(1, 'Selected option identifier required'),
      timeSpentSeconds: z.number().int().min(0).optional(),
    })
  ),
});
