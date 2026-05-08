import { Request, Response } from 'express';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { FAQService } from './faq.service';

const createFAQ = catchAsync(async (req: Request, res: Response) => {
  const result = await FAQService.createFAQ(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: 'FAQ created',
    success: true,
    data: result
  });
});

const getAllFAQs = catchAsync(async (req: Request, res: Response) => {
  const activeOnly = req.query.active === 'true';
  const result = await FAQService.getAllFAQs(activeOnly);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'FAQs retrieved',
    success: true,
    data: result
  });
});

const getFAQ = catchAsync(async (req: Request, res: Response) => {
  const result = await FAQService.getFAQ(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'FAQ retrieved',
    success: true,
    data: result
  });
});

const updateFAQ = catchAsync(async (req: Request, res: Response) => {
  const result = await FAQService.updateFAQ(req.params.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'FAQ updated',
    success: true,
    data: result
  });
});

const deleteFAQ = catchAsync(async (req: Request, res: Response) => {
  await FAQService.deleteFAQ(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'FAQ deleted',
    success: true
  });
});

export const FAQController = {
  createFAQ,
  getAllFAQs,
  getFAQ,
  updateFAQ,
  deleteFAQ
};
