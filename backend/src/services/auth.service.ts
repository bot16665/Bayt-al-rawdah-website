import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';

export const authService = {
  async register(data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (existing) throw new AppError('Email already in use', 409);
    const hashed = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password: hashed,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        cart: { create: {} },
      },
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, avatarUrl: true, createdAt: true },
    });
    const token = signToken(user.id);
    return { user, token };
  },

  async login(data: { email: string; password: string }) {
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (!user) throw new AppError('Invalid email or password', 401);
    const ok = await bcrypt.compare(data.password, user.password);
    if (!ok) throw new AppError('Invalid email or password', 401);
    const token = signToken(user.id);
    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    };
  },

  async me(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, avatarUrl: true, createdAt: true },
    });
    if (!user) throw new AppError('User not found', 404);
    return user;
  },
};
