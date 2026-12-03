import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Must be a valid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const studentRegisterSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').trim(),
  email: z.string().email('Must be a valid college domain email').toLowerCase().trim(),
  studentId: z.string().min(2, 'Roll / Enrolment ID is required').trim(),
  departmentId: z.string().min(1, 'Valid department ID is required'),
  batchYear: z.number().int().min(2020).max(2035),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const companyRegisterSchema = z
  .object({
    companyName: z.string().min(2, 'Company legal name is required').trim(),
    industrySector: z.string().min(2, 'Industry sector is required').trim().optional(),
    industry: z.string().min(2).trim().optional(),
    websiteUrl: z
      .string()
      .trim()
      .transform((val) => {
        if (!val.startsWith('http://') && !val.startsWith('https://')) {
          return `https://${val}`;
        }
        return val;
      })
      .pipe(z.string().url('Must be a valid corporate website URL (e.g. https://company.com)')),
    recruiterName: z.string().min(2, 'Recruiter full name is required').trim(),
    recruiterEmail: z.string().email('Must be a valid corporate recruiter email').toLowerCase().trim(),
    recruiterPhone: z.string().optional(),
    headquarters: z.string().min(2, 'Headquarters location is required').trim().optional(),
    location: z.string().min(2).trim().optional(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
  })
  .transform((data) => ({
    ...data,
    industrySector: data.industrySector || data.industry || 'Software & Cloud Computing',
    headquarters: data.headquarters || data.location || 'Bangalore, India',
  }));

export const academicianRegisterSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').trim(),
  email: z.string().email('Must be a valid institutional faculty email').toLowerCase().trim(),
  employeeId: z.string().min(2, 'Faculty employee ID is required').trim(),
  departmentId: z.string().min(1, 'Valid department ID is required'),
  designation: z.string().min(2, 'Academic designation is required').trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification code or token is required').trim(),
  email: z.string().email('Must be a valid email address').toLowerCase().trim().optional(),
});

export const resendVerificationSchema = z.object({
  email: z.string().email('Must be a valid email address').toLowerCase().trim(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Must be a valid email address').toLowerCase().trim(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset code or token is required').trim(),
  email: z.string().email('Must be a valid email address').toLowerCase().trim().optional(),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});
