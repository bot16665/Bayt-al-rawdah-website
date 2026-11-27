import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export const addressService = {
  async list(userId: string) {
    return prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
  },

  async create(userId: string, data: any) {
    if (data.isDefault) {
      await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    const count = await prisma.address.count({ where: { userId } });
    return prisma.address.create({ data: { ...data, userId, isDefault: data.isDefault ?? count === 0 } });
  },

  async update(userId: string, id: string, data: any) {
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) throw new AppError('Address not found', 404);
    if (data.isDefault) {
      await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return prisma.address.update({ where: { id }, data });
  },

  async remove(userId: string, id: string) {
    const existing = await prisma.address.findFirst({ where: { id, userId } });
    if (!existing) throw new AppError('Address not found', 404);
    await prisma.address.delete({ where: { id } });
    if (existing.isDefault) {
      const first = await prisma.address.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
      if (first) await prisma.address.update({ where: { id: first.id }, data: { isDefault: true } });
    }
    return { success: true };
  },
};
