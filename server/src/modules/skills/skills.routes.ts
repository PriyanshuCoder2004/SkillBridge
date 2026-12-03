import { Router } from 'express';
import { SkillsController } from './skills.controller.js';

const router = Router();

router.get('/', SkillsController.listSkills);
router.get('/roles', SkillsController.listCareerRoles);
router.get('/roles/:id', SkillsController.getCareerRole);

export default router;
