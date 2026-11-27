import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

const cartInclude = {
  items: {
    include: {
      product: {
        include: { category: { select: { id: true, name: true, slug: true } } },
      },
    },
    orderBy: { createdAt: 'asc' as const },
  },
};

async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) cart = await prisma.cart.create({ data: { userId } });
  return cart;
}

export const cartService = {
  async get(userId: string) {
    const cart = await getOrCreateCart(userId);
    return prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
  },

  async addItem(userId: string, productId: string, quantity: number) {
    const cart = await getOrCreateCart(userId);
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new AppError('Product not found', 404);
    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });
    if (existing) {
      await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + quantity } });
    } else {
      await prisma.cartItem.create({ data: { cartId: cart.id, productId, quantity } });
    }
    return this.get(userId);
  },

  async updateItem(userId: string, itemId: string, quantity: number) {
    const cart = await getOrCreateCart(userId);
    const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id } });
    if (!item) throw new AppError('Cart item not found', 404);
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity } });
    return this.get(userId);
  },

  async removeItem(userId: string, itemId: string) {
    const cart = await getOrCreateCart(userId);
    const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id } });
    if (!item) throw new AppError('Cart item not found', 404);
    await prisma.cartItem.delete({ where: { id: item.id } });
    return this.get(userId);
  },

  async clear(userId: string) {
    const cart = await getOrCreateCart(userId);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return this.get(userId);
  },
};
