import express from 'express';
import { PaymentController } from './payment.controller';
import auth from '../../middlewares/auth';
import { AuthUser } from '../../../enums/user';

const router = express.Router();

router.post('/',auth(AuthUser.ADMIN, AuthUser.CUSTOMER),PaymentController.createPayment);
router.get('/:sessionId',PaymentController.getSuccessPayment);

export const PaymentRoutes = router;