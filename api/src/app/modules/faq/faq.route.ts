import express from 'express';
import { FAQController } from './faq.controller';
import auth from '../../middlewares/auth';
import { AuthUser } from '../../../enums/user';

const router = express.Router();

// Public route — active FAQs for landing page
router.get('/', FAQController.getAllFAQs);
router.get('/:id', FAQController.getFAQ);

// Admin routes
router.post('/', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), FAQController.createFAQ);
router.patch('/:id', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), FAQController.updateFAQ);
router.delete('/:id', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), FAQController.deleteFAQ);

export const FAQRoutes = router;
