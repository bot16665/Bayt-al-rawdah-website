import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export const userService = {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, avatarUrl: true, createdAt: true },
    });
    if (!user) throw new AppError('User not found', 404);
    return user;
  },

  async updateProfile(userId: string, data: { firstName?: string; lastName?: string; phone?: string | null; avatarUrl?: string | null }) {
    return prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, avatarUrl: true, createdAt: true },
    });
  },
};
