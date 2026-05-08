import express from 'express';
import { InventoryController } from './inventory.controller';
import auth from '../../middlewares/auth';
import { AuthUser } from '../../../enums/user';

const router = express.Router();

router.get('/', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), InventoryController.getAllItems);
router.post('/', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), InventoryController.createItem);
router.get('/:id', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), InventoryController.getItem);
router.patch('/:id', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), InventoryController.updateItem);
router.delete('/:id', auth(AuthUser.ADMIN, AuthUser.SUPER_ADMIN), InventoryController.deleteItem);

export const InventoryRoutes = router;
