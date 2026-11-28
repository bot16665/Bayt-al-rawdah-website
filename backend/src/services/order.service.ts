import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { computeOrderTotals } from '../utils/pricing';

const orderInclude = {
  address: true,
  items: { include: { product: true } },
};

export const orderService = {
  async create(userId: string, data: { addressId: string; paymentMethod?: PaymentMethod; couponCode?: string }) {
    const address = await prisma.address.findFirst({ where: { id: data.addressId, userId } });
    if (!address) throw new AppError('Address not found', 404);

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });
    if (!cart || cart.items.length === 0) throw new AppError('Cart is empty', 400);

    const couponCode = data.couponCode?.trim().toUpperCase();
    const { subtotal, discount, shippingCost, total } = computeOrderTotals(
      cart.items.map((item) => ({ price: item.product.price, quantity: item.quantity })),
      couponCode,
    );

    // Payment deferred: record method as requested or COD default; do not process externally.
    const paymentMethod = data.paymentMethod || PaymentMethod.COD;
    const paymentStatus = PaymentStatus.PENDING;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId,
          addressId: address.id,
          status: 'PENDING',
          paymentMethod,
          paymentStatus,
          subtotal,
          discount,
          shippingCost,
          total,
          trackingId: `BAR-${Date.now().toString().slice(-8)}`,
          estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              productImage: item.product.imageUrl,
              concentration: item.product.concentration,
              volume: item.product.volume,
              price: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: orderInclude,
      });
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return created;
    });

    return order;
  },

  async list(userId: string) {
    return prisma.order.findMany({ where: { userId }, include: orderInclude, orderBy: { createdAt: 'desc' } });
  },

  async getById(userId: string, id: string) {
    const order = await prisma.order.findFirst({ where: { id, userId }, include: orderInclude });
    if (!order) throw new AppError('Order not found', 404);
    return order;
  },
};
