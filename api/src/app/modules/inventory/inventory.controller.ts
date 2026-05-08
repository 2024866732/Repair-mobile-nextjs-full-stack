import { Request, Response } from 'express';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { InventoryService } from './inventory.service';

const createItem = catchAsync(async (req: Request, res: Response) => {
  const result = await InventoryService.createItem(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: 'Inventory item created',
    success: true,
    data: result
  });
});

const getAllItems = catchAsync(async (_req: Request, res: Response) => {
  const result = await InventoryService.getAllItems();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Inventory items retrieved',
    success: true,
    data: result
  });
});

const getItem = catchAsync(async (req: Request, res: Response) => {
  const result = await InventoryService.getItem(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Inventory item retrieved',
    success: true,
    data: result
  });
});

const updateItem = catchAsync(async (req: Request, res: Response) => {
  const result = await InventoryService.updateItem(req.params.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Inventory item updated',
    success: true,
    data: result
  });
});

const deleteItem = catchAsync(async (req: Request, res: Response) => {
  await InventoryService.deleteItem(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Inventory item deleted',
    success: true
  });
});

export const InventoryController = {
  createItem,
  getAllItems,
  getItem,
  updateItem,
  deleteItem
};
