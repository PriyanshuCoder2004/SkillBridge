import { z } from 'zod';

export const uploadSignatureSchema = z.object({
  folder: z.string().optional().default('skillbridge/documents'),
  documentType: z.enum(['RESUME', 'CERTIFICATE', 'TRANSCRIPT', 'PROJECT_REPORT']).optional(),
});

export const createDocumentSchema = z.object({
  title: z.string().min(2).max(150),
  documentType: z.enum(['RESUME', 'CERTIFICATE', 'TRANSCRIPT', 'PROJECT_REPORT']),
  cloudinaryPublicId: z.string().min(3),
  fileFormat: z.string().min(2).max(10).default('pdf'),
  fileSizeBytes: z.number().int().positive().max(5 * 1024 * 1024, 'File size cannot exceed 5MB'),
  isPrivate: z.boolean().default(true),
});

export const createPortfolioItemSchema = z.object({
  title: z.string().min(3).max(150),
  category: z.enum(['ACADEMIC_PROJECT', 'INTERNSHIP', 'CERTIFICATION', 'HACKATHON', 'PUBLICATION']),
  description: z.string().min(10).max(2000),
  projectUrl: z.string().url().optional().or(z.literal('')),
});

export const updatePortfolioItemSchema = createPortfolioItemSchema.partial();
