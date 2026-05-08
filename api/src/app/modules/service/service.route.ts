import express, { NextFunction, Request, Response } from 'express';
import { CloudinaryHelper } from '../../../helpers/uploadHelper';
import { ServicesController } from './service.controller';
import auth from '../../middlewares/auth';
import { AuthUser } from '../../../enums/user';

const router = express.Router();

router.get('/slots/available', ServicesController.getAvailableSlots);
router.post('/booking', ServicesController.createBooking);
router.get('/booking/:id/status', ServicesController.getBookingStatus);

router.get('/admin/dashboard', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), ServicesController.getDashboardStats);
router.patch('/booking/:id/status', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN, AuthUser.TECHNICIAN), ServicesController.updateBookingStatus);
router.patch('/booking/:id/assign', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), ServicesController.assignTechnician);

router.get('/:id', ServicesController.getSingleService);
router.post('/create-service',
    auth(AuthUser.ADMIN, AuthUser.CUSTOMER, AuthUser.SUPER_ADMIN),
    CloudinaryHelper.upload.single('file'),
    (req: Request, res: Response, next: NextFunction) => {
        return ServicesController.CreateService(req, res, next)
    }
);

router.get('/',auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN, AuthUser.CUSTOMER), ServicesController.getAllServices);
router.delete('/:id', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN, AuthUser.CUSTOMER), ServicesController.deleteService);
router.patch('/:id',
    auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN, AuthUser.CUSTOMER),
    CloudinaryHelper.upload.single('file'),
    (req: Request, res: Response, next: NextFunction) => {
        return ServicesController.updateService(req, res, next)
    });

export const ServicesRoutes = router;