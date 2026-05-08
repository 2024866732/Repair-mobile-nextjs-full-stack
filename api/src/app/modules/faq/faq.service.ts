import prisma from '../../../shared/prisma';
import { FAQ } from '@prisma/client';
import ApiError from '../../errors/apiError';
import httpStatus from 'http-status';

const createFAQ = async (data: { question: string; answer: string; order?: number }): Promise<FAQ> => {
  return prisma.fAQ.create({ data });
};

const getAllFAQs = async (activeOnly = false): Promise<FAQ[]> => {
  const where = activeOnly ? { isActive: true } : {};
  return prisma.fAQ.findMany({ where, orderBy: { order: 'asc' } });
};

const getFAQ = async (id: string): Promise<FAQ | null> => {
  return prisma.fAQ.findUnique({ where: { id } });
};

const updateFAQ = async (id: string, data: Partial<FAQ>): Promise<FAQ> => {
  const faq = await prisma.fAQ.findUnique({ where: { id } });
  if (!faq) throw new ApiError(httpStatus.NOT_FOUND, 'FAQ not found');
  return prisma.fAQ.update({ where: { id }, data });
};

const deleteFAQ = async (id: string): Promise<FAQ> => {
  const faq = await prisma.fAQ.findUnique({ where: { id } });
  if (!faq) throw new ApiError(httpStatus.NOT_FOUND, 'FAQ not found');
  return prisma.fAQ.delete({ where: { id } });
};

export const FAQService = {
  createFAQ,
  getAllFAQs,
  getFAQ,
  updateFAQ,
  deleteFAQ
};
