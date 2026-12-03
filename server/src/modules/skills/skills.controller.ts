import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma.js';

export class SkillsController {
  public static async listSkills(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await prisma.skillCategory.findMany({
        include: {
          skills: {
            orderBy: { name: 'asc' },
          },
        },
        orderBy: { name: 'asc' },
      });

      const skills = categories.flatMap((c) =>
        c.skills.map((s) => ({
          ...s,
          category: c.name,
        }))
      );

      return res.json({
        success: true,
        data: { categories, skills },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async listCareerRoles(req: Request, res: Response, next: NextFunction) {
    try {
      const roles = await prisma.careerRole.findMany({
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
        orderBy: { title: 'asc' },
      });

      return res.json({
        success: true,
        data: { roles },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getCareerRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const role = await prisma.careerRole.findUnique({
        where: { id },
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
      });

      if (!role) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Career role not found' },
        });
      }

      return res.json({
        success: true,
        data: { role },
      });
    } catch (error) {
      next(error);
    }
  }
}
