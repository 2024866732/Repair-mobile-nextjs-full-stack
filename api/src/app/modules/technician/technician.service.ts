import prisma from '../../../shared/prisma';
import { User, UserRole } from '@prisma/client';
import ApiError from '../../errors/apiError';
import httpStatus from 'http-status';

const UserInstance = {
  id: true,
  name: true,
  email: true,
  role: true,
  profileImg: true
};

const getAllTechnicians = async (): Promise<Partial<User>[]> => {
  return prisma.user.findMany({
    where: { role: UserRole.technician },
    select: UserInstance,
    orderBy: { name: 'asc' }
  });
};

const getTechnicianById = async (id: string): Promise<Partial<User> | null> => {
  return prisma.user.findFirst({
    where: { id, role: UserRole.technician },
    select: UserInstance
  });
};

const getTechnicianWorkload = async (id: string) => {
  const tech = await prisma.user.findFirst({
    where: { id, role: UserRole.technician }
  });
  if (!tech) throw new ApiError(httpStatus.NOT_FOUND, 'Technician not found');

  const activeJobs = await prisma.service.count({
    where: {
      technicianId: id,
      status: { in: ['DIAGNOSING', 'IN_PROGRESS'] }
    }
  });

  const completedJobs = await prisma.service.count({
    where: {
      technicianId: id,
      status: 'COMPLETED'
    }
  });

  const recentJobs = await prisma.service.findMany({
    where: { technicianId: id },
    orderBy: { updatedAt: 'desc' },
    take: 10,
    select: {
      id: true,
      brand: true,
      model: true,
      issue: true,
      status: true,
      updatedAt: true
    }
  });

  return { tech, activeJobs, completedJobs, recentJobs };
};

export const TechnicianService = {
  getAllTechnicians,
  getTechnicianById,
  getTechnicianWorkload
};
