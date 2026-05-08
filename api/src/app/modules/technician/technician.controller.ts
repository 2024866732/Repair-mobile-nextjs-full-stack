import { Request, Response } from 'express';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { TechnicianService } from './technician.service';

const getAllTechnicians = catchAsync(async (_req: Request, res: Response) => {
  const result = await TechnicianService.getAllTechnicians();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Technicians retrieved',
    success: true,
    data: result
  });
});

const getTechnicianById = catchAsync(async (req: Request, res: Response) => {
  const result = await TechnicianService.getTechnicianById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Technician retrieved',
    success: true,
    data: result
  });
});

const getTechnicianWorkload = catchAsync(async (req: Request, res: Response) => {
  const result = await TechnicianService.getTechnicianWorkload(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Technician workload retrieved',
    success: true,
    data: result
  });
});

export const TechnicianController = {
  getAllTechnicians,
  getTechnicianById,
  getTechnicianWorkload
};
