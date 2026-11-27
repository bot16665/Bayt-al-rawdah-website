import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export const wishlistService = {
  async list(userId: string) {
    return prisma.wishlist.findMany({
      where: { userId },
      include: { product: { include: { category: { select: { id: true, name: true, slug: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  async add(userId: string, productId: string) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new AppError('Product not found', 404);
    await prisma.wishlist.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    });
    return this.list(userId);
  },

  async remove(userId: string, productId: string) {
    await prisma.wishlist.deleteMany({ where: { userId, productId } });
    return this.list(userId);
  },
};
