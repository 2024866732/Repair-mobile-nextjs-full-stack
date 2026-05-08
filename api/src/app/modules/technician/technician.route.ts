import express from 'express';
import { TechnicianController } from './technician.controller';
import auth from '../../middlewares/auth';
import { AuthUser } from '../../../enums/user';

const router = express.Router();

router.get('/', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), TechnicianController.getAllTechnicians);
router.get('/:id', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), TechnicianController.getTechnicianById);
router.get('/:id/workload', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN, AuthUser.TECHNICIAN), TechnicianController.getTechnicianWorkload);

export const TechnicianRoutes = router;
