import { Prisma, Service, ServiceStatus, UserRole } from '@prisma/client';
import prisma from "../../../shared/prisma";
import ApiError from "../../errors/apiError";
import httpStatus from "http-status";
import { CloudinaryHelper } from '../../../helpers/uploadHelper';
import { Request } from 'express';
import { UserInstance } from '../../../constant';
import { IPaginationOtpions } from '../../../interfaces/pagination';
import calculatePagination from '../../../shared/paginationHelper';
import { serviceSearchTermField } from './service.constant';
import { IGenericResponse } from '../../../interfaces/common';

// Valid status transitions
const STATUS_ORDER: ServiceStatus[] = [
  ServiceStatus.PENDING,
  ServiceStatus.CONFIRMED,
  ServiceStatus.DIAGNOSING,
  ServiceStatus.IN_PROGRESS,
  ServiceStatus.WAITING_FOR_PARTS,
  ServiceStatus.READY_FOR_PICKUP,
  ServiceStatus.COMPLETED
];

const isValidTransition = (current: ServiceStatus, next: ServiceStatus): boolean => {
  if (next === ServiceStatus.CANCELLED) return true;
  const currentIndex = STATUS_ORDER.indexOf(current);
  const nextIndex = STATUS_ORDER.indexOf(next);
  return nextIndex >= currentIndex;
};

interface CreateBookingData {
  brand: string;
  model: string;
  issue: string;
  appointment_date: string;
  timeSlot: string;
  deviceIssue?: string;
  img?: string;
}

const CreateService = async (req: Request): Promise<Service | null> => {
    const user = req.user;
    const data = JSON.parse(req.body.data);
    const file = req.file;

    if (file) {
        const uploadImage = await CloudinaryHelper.uploadFile(file);
        if (uploadImage) {
            data['img'] = uploadImage.secure_url
        } else {
            throw new ApiError(httpStatus.EXPECTATION_FAILED, 'Failed to Upload Image !')
        }
    }
    if (user) {
        data['userId'] = user.id
    }
    const result = await prisma.service.create({
        data: data,
        include: {
            user: {
                select: UserInstance
            }
        }
    });

    // Create initial status history
    await prisma.statusHistory.create({
        data: {
            serviceId: result.id,
            status: ServiceStatus.PENDING,
            note: 'Booking created'
        }
    });

    return result;
}

const createBooking = async (data: CreateBookingData, userId?: string): Promise<Service> => {
  // Check slot availability
  const existingBooking = await prisma.service.findFirst({
    where: {
      appointment_date: new Date(data.appointment_date),
      timeSlot: data.timeSlot,
      status: { not: ServiceStatus.CANCELLED }
    }
  });

  if (existingBooking) {
    throw new ApiError(httpStatus.CONFLICT, 'Time slot already booked');
  }

  const booking = await prisma.service.create({
    data: {
      brand: data.brand,
      model: data.model,
      issue: data.issue,
      appointment_date: new Date(data.appointment_date),
      timeSlot: data.timeSlot,
      deviceIssue: data.deviceIssue,
      img: data.img,
      userId: userId || '',
      status: ServiceStatus.PENDING
    },
    include: {
      user: { select: UserInstance },
      statusHistory: true
    }
  });

  // Create initial status history
  await prisma.statusHistory.create({
    data: {
      serviceId: booking.id,
      status: ServiceStatus.PENDING,
      note: 'Booking created'
    }
  });

  return booking;
}

const getBookingStatus = async (bookingId: string): Promise<Service | null> => {
  return prisma.service.findUnique({
    where: { id: bookingId },
    include: {
      statusHistory: {
        orderBy: { changedAt: 'desc' }
      },
      user: { select: UserInstance }
    }
  });
}

const updateBookingStatus = async (
  bookingId: string,
  newStatus: ServiceStatus,
  note?: string,
  technicianId?: string
): Promise<Service> => {
  const booking = await prisma.service.findUnique({
    where: { id: bookingId }
  });

  if (!booking) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Booking not found');
  }

  if (!isValidTransition(booking.status, newStatus)) {
    throw new ApiError(httpStatus.BAD_REQUEST, `Cannot transition from ${booking.status} to ${newStatus}`);
  }

  const updateData: Prisma.ServiceUpdateInput = {
    status: newStatus
  };

  if (technicianId) {
    updateData.technician = { connect: { id: technicianId } };
  }

  if (newStatus === ServiceStatus.COMPLETED) {
    updateData.isReady = true;
    updateData.isFixed = true;
  }

  const result = await prisma.service.update({
    where: { id: bookingId },
    data: updateData,
    include: {
      user: { select: UserInstance },
      statusHistory: true
    }
  });

  // Create status history entry
  await prisma.statusHistory.create({
    data: {
      serviceId: bookingId,
      status: newStatus,
      note: note || `Status updated to ${newStatus}`
    }
  });

  return result;
}

const getAvailableSlots = async (date: string): Promise<string[]> => {
  const allSlots = [
    '09:00-10:00',
    '10:00-11:00',
    '11:00-12:00',
    '12:00-13:00',
    '14:00-15:00',
    '15:00-16:00',
    '16:00-17:00',
    '17:00-18:00'
  ];

  const booked = await prisma.service.findMany({
    where: {
      appointment_date: new Date(date),
      status: { not: ServiceStatus.CANCELLED }
    },
    select: { timeSlot: true }
  });

  const bookedSlots = booked.map(b => b.timeSlot);
  return allSlots.filter(slot => !bookedSlots.includes(slot));
}

const getServices = async (
    user: any,
    filters: any,
    options: IPaginationOtpions
): Promise<IGenericResponse<Service[]>> => {
    const { limit, page, skip } = calculatePagination(options);
    const { searchTerm, ...filterData } = filters;
    const andConditions = [];

    if (searchTerm) {
        andConditions.push({
            OR: serviceSearchTermField.map((field) => ({
                [field]: {
                    contains: searchTerm,
                    mode: 'insensitive'
                }
            }))
        })
    };
    
    if (Object.keys(filterData).length > 0) {
        andConditions.push({
            AND: Object.entries(filterData).map(([key, value]) => ({
                [key]: { equals: value }
            }))
        });
    }
    const whereConditions: Prisma.ServiceWhereInput = andConditions.length > 0 ? { AND: andConditions } : {};
    
    const total = await prisma.service.count({ where: whereConditions });
    if (user.role === UserRole.customer) {
        const result = await prisma.service.findMany({
            where: {
                userId: user.id
            },
            include: {
                user: {
                    select: UserInstance
                }
            }
        })
        return {
            meta: {
                total,
                page,
                limit
            },
            data: result
        };
    } else {
        const result = await prisma.service.findMany({
            skip,
            take: limit,
            include: {
                user: {
                    select : UserInstance
                }
            },
            where: whereConditions,
            orderBy: options.sortBy && options.sortOrder ? {
                [options.sortBy]: options.sortOrder
            } : {
                createdAt: 'desc'
            }
        });
        return {
            meta: {
                total,
                page,
                limit
            },
            data: result
        };
    }

}

const getSingleService = async (id: string): Promise<Service | null> => {
    const result = await prisma.service.findUnique({
        where: { id },
        include: {
            user: {
                select: UserInstance
            }
        }
    });
    return result;
}

const deleteService = async (id: string): Promise<Service | null> => {
    const result = await prisma.service.delete({
        where: { id }
    });
    return result;
}

const updateService = async (req: Request): Promise<Service | null> => {
    const file = req.file;
    const id = req.params.id;
    const data: Service = JSON.parse(req.body.data);
    if(data.status === ServiceStatus.completed){
        data['isReady'] = true
        data['isFixed'] = true
    }
    if (file) {
        const uploadImage = await CloudinaryHelper.uploadFile(file);
        if (uploadImage) {
            data['img'] = uploadImage.secure_url
        } else {
            throw new ApiError(httpStatus.EXPECTATION_FAILED, 'Failed to Upload Image !')
        }
    }
    const result = await prisma.service.update({
        where: { id },
        data: data
    });
    return result;
}

const getDashboardStats = async () => {
    const [total, pending, inProgress, completed, cancelled] = await Promise.all([
        prisma.service.count(),
        prisma.service.count({ where: { status: ServiceStatus.PENDING } }),
        prisma.service.count({ where: { status: ServiceStatus.IN_PROGRESS } }),
        prisma.service.count({ where: { status: ServiceStatus.COMPLETED } }),
        prisma.service.count({ where: { status: ServiceStatus.CANCELLED } })
    ]);

    const recentBookings = await prisma.service.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
            user: { select: UserInstance },
            statusHistory: { orderBy: { changedAt: 'desc' }, take: 1 }
        }
    });

    const statusCounts = {
        PENDING: pending,
        CONFIRMED: await prisma.service.count({ where: { status: ServiceStatus.CONFIRMED } }),
        DIAGNOSING: await prisma.service.count({ where: { status: ServiceStatus.DIAGNOSING } }),
        IN_PROGRESS: inProgress,
        WAITING_FOR_PARTS: await prisma.service.count({ where: { status: ServiceStatus.WAITING_FOR_PARTS } }),
        READY_FOR_PICKUP: await prisma.service.count({ where: { status: ServiceStatus.READY_FOR_PICKUP } }),
        COMPLETED: completed,
        CANCELLED: cancelled
    };

    return {
        total,
        pending,
        inProgress,
        completed,
        cancelled,
        statusCounts,
        recentBookings
    };
}

const addDiagnosisNotes = async (bookingId: string, notes: string): Promise<Service> => {
    return prisma.service.update({
        where: { id: bookingId },
        data: { diagnosisNotes: notes }
    });
}

const addRepairNotes = async (bookingId: string, notes: string): Promise<Service> => {
    return prisma.service.update({
        where: { id: bookingId },
        data: { repairNotes: notes }
    });
}

const assignTechnician = async (bookingId: string, technicianId: string): Promise<Service> => {
    const tech = await prisma.user.findFirst({
        where: { id: technicianId, role: UserRole.technician }
    });
    if (!tech) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Technician not found');
    }
    return prisma.service.update({
        where: { id: bookingId },
        data: { technicianId },
        include: {
            user: { select: UserInstance },
            technician: { select: UserInstance }
        }
    });
}

export const ServicesService = {
    CreateService,
    createBooking,
    getServices,
    updateService,
    deleteService,
    getSingleService,
    getBookingStatus,
    updateBookingStatus,
    getAvailableSlots,
    getDashboardStats,
    addDiagnosisNotes,
    addRepairNotes,
    assignTechnician
}