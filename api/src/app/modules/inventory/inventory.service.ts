import { InventoryItem } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../errors/apiError';
import httpStatus from 'http-status';

const createItem = async (data: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<InventoryItem> => {
  return prisma.inventoryItem.create({ data });
};

const getAllItems = async (): Promise<InventoryItem[]> => {
  return prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });
};

const getItem = async (id: string): Promise<InventoryItem | null> => {
  return prisma.inventoryItem.findUnique({ where: { id } });
};

const updateItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const item = await prisma.inventoryItem.findUnique({ where: { id } });
  if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Inventory item not found');
  return prisma.inventoryItem.update({ where: { id }, data });
};

const deleteItem = async (id: string): Promise<InventoryItem> => {
  const item = await prisma.inventoryItem.findUnique({ where: { id } });
  if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Inventory item not found');
  return prisma.inventoryItem.delete({ where: { id } });
};

const getLowStock = async (): Promise<InventoryItem[]> => {
  return prisma.inventoryItem.findMany({
    where: { quantity: { lte: prisma.inventoryItem.fields.minLevel } }
  });
};

export const InventoryService = {
  createItem,
  getAllItems,
  getItem,
  updateItem,
  deleteItem,
  getLowStock
};
