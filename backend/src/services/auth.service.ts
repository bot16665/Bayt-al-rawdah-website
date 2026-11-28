import { randomBytes } from 'crypto';
import bcrypt from 'bcrypt';
import { AuthProvider } from '@prisma/client';
import { prisma } from '../config/prisma';
import { getSupabaseAdmin } from '../config/supabase';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';

const userSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  phone: true,
  avatarUrl: true,
  createdAt: true,
} as const;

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

  async google(data: { accessToken: string }) {
    const { data: authData, error } = await getSupabaseAdmin().auth.getUser(data.accessToken);
    if (error || !authData.user?.email) {
      throw new AppError('Invalid or expired Google session', 401);
    }

    const email = authData.user.email.toLowerCase();
    const metadata = authData.user.user_metadata || {};
    const googleId = authData.user.id;
    const fullName = String(metadata.full_name || metadata.name || '').trim();
    const nameParts = fullName.split(/\s+/).filter(Boolean);
    const firstName = String(metadata.given_name || nameParts[0] || 'Patron').slice(0, 80);
    const lastName = String(metadata.family_name || nameParts.slice(1).join(' ') || 'Patron').slice(0, 80);
    const avatarUrl = String(metadata.avatar_url || metadata.picture || '') || null;

    const byGoogleId = await prisma.user.findUnique({ where: { googleId } });
    if (byGoogleId && byGoogleId.email !== email) {
      throw new AppError('This Google account is linked to a different email', 409);
    }

    let user;
    if (byGoogleId) {
      user = await prisma.user.update({
        where: { id: byGoogleId.id },
        data: { emailVerified: true, avatarUrl: byGoogleId.avatarUrl || avatarUrl },
        select: userSelect,
      });
    } else {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing?.googleId && existing.googleId !== googleId) {
        throw new AppError('This email is linked to a different Google account', 409);
      }

      if (existing) {
        // Same person as OTP: keep the password and issue the same app JWT.
        user = await prisma.user.update({
          where: { id: existing.id },
          data: {
            googleId,
            emailVerified: true,
            avatarUrl: existing.avatarUrl || avatarUrl,
            authProvider: existing.authProvider === AuthProvider.GOOGLE ? AuthProvider.GOOGLE : AuthProvider.BOTH,
          },
          select: userSelect,
        });
      } else {
        const randomPassword = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
        user = await prisma.user.create({
          data: {
            email,
            password: randomPassword,
            firstName,
            lastName,
            avatarUrl,
            googleId,
            emailVerified: true,
            authProvider: AuthProvider.GOOGLE,
            cart: { create: {} },
          },
          select: userSelect,
        });
      }
    }

    return { user, token: signToken(user.id) };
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
