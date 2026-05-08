import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { Service } from "@prisma/client";
import { ServicesService } from "./service.service";
import pick from "../../../shared/pick";
import { serviceFilterField } from "./service.constant";

const CreateService = catchAsync(async (req: Request, res: Response) => {
    const result = await ServicesService.CreateService(req);
    sendResponse<Service>(res, {
        statusCode: httpStatus.OK,
        message: "Service Updated Successfully!",
        success: true,
        data: result
    })
})

const getAllServices = catchAsync(async (req: Request, res: Response) => {
    const filter = pick(req.query, serviceFilterField);
    const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder'])
    const result = await ServicesService.getServices(req.user, filter, options);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        message: "Services Retrive Successfully",
        success: true,
        data: result
    })
})

const getSingleService = catchAsync(async (req: Request, res: Response) => {
    const result = await ServicesService.getSingleService(req.params.id);
    sendResponse<Service>(res, {
        statusCode: httpStatus.OK,
        message: "Services Retrive Successfully",
        success: true,
        data: result
    })
})

const updateService = catchAsync(async (req: Request, res: Response) => {
    const result = await ServicesService.updateService(req);
    sendResponse<Service>(res, {
        statusCode: httpStatus.OK,
        message: "Service Updated Successfully",
        success: true,
    })
})

const deleteService = catchAsync(async (req: Request, res: Response) => {
    await ServicesService.deleteService(req.params.id);
    sendResponse<Service>(res, {
        statusCode: httpStatus.OK,
        message: "Service deleted Successfully",
        success: true,
    })
})


const createBooking = catchAsync(async (req: Request, res: Response) => {
    const result = await ServicesService.createBooking(req.body, req.user?.id);
    sendResponse<Service>(res, {
        statusCode: httpStatus.CREATED,
        message: "Booking Created Successfully!",
        success: true,
        data: result
    })
})

const getBookingStatus = catchAsync(async (req: Request, res: Response) => {
    const result = await ServicesService.getBookingStatus(req.params.id);
    sendResponse<Service>(res, {
        statusCode: httpStatus.OK,
        message: "Booking Status Retrieved Successfully",
        success: true,
        data: result
    })
})

const updateBookingStatus = catchAsync(async (req: Request, res: Response) => {
    const { status, note, technicianId } = req.body;
    const result = await ServicesService.updateBookingStatus(req.params.id, status, note, technicianId);
    sendResponse<Service>(res, {
        statusCode: httpStatus.OK,
        message: "Booking Status Updated Successfully",
        success: true,
        data: result
    })
})

const getAvailableSlots = catchAsync(async (req: Request, res: Response) => {
    const date = req.query.date as string;
    const result = await ServicesService.getAvailableSlots(date);
    sendResponse<string[]>(res, {
        statusCode: httpStatus.OK,
        message: "Available slots retrieved",
        success: true,
        data: result
    })
})

const getDashboardStats = catchAsync(async (req: Request, res: Response) => {
    const result = await ServicesService.getDashboardStats();
    sendResponse(res, {
        statusCode: httpStatus.OK,
        message: "Dashboard stats retrieved",
        success: true,
        data: result
    })
})

const assignTechnician = catchAsync(async (req: Request, res: Response) => {
    const { technicianId } = req.body;
    const result = await ServicesService.assignTechnician(req.params.id, technicianId);
    sendResponse<Service>(res, {
        statusCode: httpStatus.OK,
        message: "Technician assigned successfully",
        success: true,
        data: result
    })
})

export const ServicesController = {
    CreateService,
    createBooking,
    deleteService,
    updateService,
    getSingleService,
    getAllServices,
    getBookingStatus,
    updateBookingStatus,
    getAvailableSlots,
    getDashboardStats,
    assignTechnician
}
