import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';
import { CloudinaryService } from '../../services/cloudinary.service.js';
import {
  createDocumentSchema,
  createPortfolioItemSchema,
  updatePortfolioItemSchema,
} from './documents.schema.js';

export class DocumentsController {
  /**
   * Generates signed upload parameters for direct client-to-Cloudinary upload.
   */
  public static async getUploadSignature(req: Request, res: Response, next: NextFunction) {
    try {
      if (!CloudinaryService.isConfigured()) {
        return res.status(503).json({
          code: 'EXTERNAL_SERVICE_ERROR',
          message: 'Cloudinary storage service is unconfigured or unavailable.',
        });
      }

      const folder = (req.body.folder as string) || 'skillbridge/documents';
      const signaturePayload = CloudinaryService.generateUploadSignature(folder);

      return res.status(200).json({
        success: true,
        status: 'success',
        data: signaturePayload,
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * Retrieves all documents belonging to the authenticated student.
   */
  public static async getStudentDocuments(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }

      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (!studentProfile) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Student profile not found.' });
      }

      const documents = await prisma.document.findMany({
        where: { studentId: studentProfile.id },
        orderBy: { createdAt: 'desc' },
        include: {
          consentGrants: {
            select: {
              id: true,
              applicationId: true,
              status: true,
              grantedAt: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        status: 'success',
        data: documents,
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * Registers a newly uploaded Cloudinary document in PostgreSQL.
   */
  public static async createDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }

      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (!studentProfile) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Student profile not found.' });
      }

      const validated = createDocumentSchema.parse(req.body);

      const document = await prisma.document.create({
        data: {
          studentId: studentProfile.id,
          title: validated.title,
          documentType: validated.documentType,
          cloudinaryPublicId: validated.cloudinaryPublicId,
          fileFormat: validated.fileFormat,
          fileSizeBytes: validated.fileSizeBytes,
          isPrivate: validated.isPrivate,
        },
      });

      return res.status(201).json({
        success: true,
        status: 'success',
        data: document,
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * Deletes a student's document.
   */
  public static async deleteDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }
      const { id } = req.params;

      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (!studentProfile) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Student profile not found.' });
      }

      const existingDoc = await prisma.document.findFirst({
        where: { id, studentId: studentProfile.id },
      });

      if (!existingDoc) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Document not found.' });
      }

      await prisma.document.delete({
        where: { id },
      });

      return res.status(200).json({
        success: true,
        status: 'success',
        message: 'Document removed from vault successfully.',
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * Generates a temporary 15-minute signed download URL for an authorized consumer.
   * Access requires ownership (Student) or active DocumentConsentGrant (Company).
   */
  public static async getDocumentAccessUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }
      const { id } = req.params;

      const document = await prisma.document.findUnique({
        where: { id },
      });

      if (!document) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Document not found.' });
      }

      // Check role authorization
      if (user.role === 'STUDENT') {
        const studentProfile = await prisma.studentProfile.findUnique({
          where: { userId: user.userId },
        });
        if (!studentProfile || document.studentId !== studentProfile.id) {
          return res.status(403).json({
            code: 'FORBIDDEN',
            message: 'You do not have permission to access this document.',
          });
        }
      } else if (user.role === 'COMPANY') {
        const companyProfile = await prisma.companyProfile.findUnique({
          where: { userId: user.userId },
        });

        if (!companyProfile) {
          return res.status(403).json({ code: 'FORBIDDEN', message: 'Company profile not found.' });
        }

        // Verify active consent grant binding this document to an application for this company
        const grant = await prisma.documentConsentGrant.findFirst({
          where: {
            documentId: id,
            status: 'ACTIVE',
            application: {
              opportunity: {
                companyId: companyProfile.id,
              },
            },
          },
        });

        if (!grant) {
          return res.status(403).json({
            code: 'CONSENT_REQUIRED',
            message: 'Access denied: Student has not granted or has revoked access to this document.',
          });
        }
      } else if (user.role !== 'COLLEGE_ADMIN') {
        return res.status(403).json({ code: 'FORBIDDEN', message: 'Unauthorized role.' });
      }

      if (!CloudinaryService.isConfigured()) {
        return res.status(503).json({
          code: 'EXTERNAL_SERVICE_ERROR',
          message: 'Cloudinary storage service is unconfigured or unavailable.',
        });
      }

      const accessUrl = CloudinaryService.generateSignedDeliveryUrl(
        document.cloudinaryPublicId,
        document.fileFormat,
        900 // 15 mins
      );

      return res.status(200).json({
        success: true,
        status: 'success',
        data: {
          accessUrl,
          expiresInSeconds: 900,
          documentTitle: document.title,
          fileFormat: document.fileFormat,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * Revokes student consent for a specific document grant.
   */
  public static async revokeConsentGrant(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }
      const { id } = req.params;

      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (!studentProfile) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Student profile not found.' });
      }

      const grant = await prisma.documentConsentGrant.findFirst({
        where: {
          id,
          document: {
            studentId: studentProfile.id,
          },
        },
      });

      if (!grant) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Consent grant not found.' });
      }

      const updated = await prisma.documentConsentGrant.update({
        where: { id },
        data: {
          status: 'REVOKED',
          revokedAt: new Date(),
        },
      });

      return res.status(200).json({
        success: true,
        status: 'success',
        message: 'Document consent revoked successfully. Recruiter access terminated.',
        data: updated,
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * Portfolio Items CRUD
   */
  public static async getPortfolioItems(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (!studentProfile) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Student profile not found.' });
      }

      const items = await prisma.portfolioItem.findMany({
        where: { studentId: studentProfile.id },
        orderBy: { createdAt: 'desc' },
      });

      return res.status(200).json({
        success: true,
        status: 'success',
        data: items,
      });
    } catch (err) {
      return next(err);
    }
  }

  public static async createPortfolioItem(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (!studentProfile) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Student profile not found.' });
      }

      const validated = createPortfolioItemSchema.parse(req.body);

      const item = await prisma.portfolioItem.create({
        data: {
          studentId: studentProfile.id,
          title: validated.title,
          category: validated.category,
          description: validated.description,
          projectUrl: validated.projectUrl || null,
        },
      });

      return res.status(201).json({
        success: true,
        status: 'success',
        data: item,
      });
    } catch (err) {
      return next(err);
    }
  }

  public static async deletePortfolioItem(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      }
      const { id } = req.params;

      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
      });

      if (!studentProfile) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Student profile not found.' });
      }

      const existing = await prisma.portfolioItem.findFirst({
        where: { id, studentId: studentProfile.id },
      });

      if (!existing) {
        return res.status(404).json({ code: 'NOT_FOUND', message: 'Portfolio item not found.' });
      }

      await prisma.portfolioItem.delete({
        where: { id },
      });

      return res.status(200).json({
        success: true,
        status: 'success',
        message: 'Portfolio item deleted successfully.',
      });
    } catch (err) {
      return next(err);
    }
  }
}
