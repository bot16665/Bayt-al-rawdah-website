import { randomBytes } from 'crypto';
import {
  Concentration,
  OrderStatus,
  PaymentGatewayStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { getRazorpay, getRazorpayKeyId } from '../config/razorpay';
import { AppError } from '../utils/AppError';
import { computeOrderTotals, toPaise, type CartSnapshotItem } from '../utils/pricing';
import { verifyPaymentSignature, verifyWebhookSignature } from '../utils/signature';

const currency = 'INR';

const notesSchema = z.object({
  userId: z.string().min(1),
  addressId: z.string().min(1),
  cartId: z.string().min(1),
  paymentMethod: z.enum(['UPI', 'CARD', 'NETBANKING']),
  couponCode: z.string().optional(),
  subtotal: z.number(),
  discount: z.number(),
  shippingCost: z.number(),
  total: z.number(),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      productName: z.string().min(1),
      productImage: z.string().min(1),
      concentration: z.nativeEnum(Concentration),
      volume: z.number().int().positive(),
      price: z.number(),
      quantity: z.number().int().positive(),
    }),
  ),
});

type PaymentNotes = z.infer<typeof notesSchema>;

const webhookSchema = z.object({
  id: z.string().min(1),
  event: z.string().min(1),
  payload: z
    .object({
      payment: z
        .object({
          entity: z.object({
            id: z.string().min(1),
            order_id: z.string().min(1),
            signature: z.string().optional(),
          }),
        })
        .optional(),
    })
    .passthrough(),
});

type PaymentUpdate = {
  razorpayPaymentId?: string;
  razorpaySignature?: string | null;
};

function isUniqueViolation(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

async function getCartSnapshot(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) throw new AppError('Cart is empty', 400);

  const items: CartSnapshotItem[] = cart.items.map((item) => ({
    productId: item.productId,
    productName: item.product.name,
    productImage: item.product.imageUrl,
    concentration: item.product.concentration,
    volume: item.product.volume,
    price: item.product.price,
    quantity: item.quantity,
  }));

  return { cartId: cart.id, items };
}

async function createOrderFromPayment(tx: Prisma.TransactionClient, payment: { id: string; notes: Prisma.JsonValue }) {
  const notes = notesSchema.parse(payment.notes);
  const order = await tx.order.create({
    data: {
      userId: notes.userId,
      addressId: notes.addressId,
      status: OrderStatus.PENDING,
      paymentMethod: notes.paymentMethod as PaymentMethod,
      paymentStatus: PaymentStatus.PAID,
      subtotal: notes.subtotal,
      discount: notes.discount,
      shippingCost: notes.shippingCost,
      total: notes.total,
      trackingId: `BAR-${Date.now().toString().slice(-8)}`,
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      items: {
        create: notes.items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          productImage: item.productImage,
          concentration: item.concentration as Concentration,
          volume: item.volume,
          price: item.price,
          quantity: item.quantity,
        })),
      },
    },
  });

  await tx.cartItem.deleteMany({ where: { cartId: notes.cartId } });
  await tx.payment.update({ where: { id: payment.id }, data: { orderId: order.id } });
  return order;
}

export const paymentService = {
  /** Amounts, discount and shipping are always computed from the real cart on the server. */
  async createOrder(userId: string, data: { addressId: string; paymentMethod: 'UPI' | 'CARD' | 'NETBANKING'; couponCode?: string }) {
    const address = await prisma.address.findFirst({ where: { id: data.addressId, userId } });
    if (!address) throw new AppError('Address not found', 404);

    const { cartId, items } = await getCartSnapshot(userId);
    const couponCode = data.couponCode?.trim().toUpperCase();
    const totals = computeOrderTotals(items, couponCode);
    const amount = toPaise(totals.total);
    if (amount <= 0) throw new AppError('Invalid order total', 400);

    const receipt = `rcptd_${Date.now().toString().slice(-8)}_${randomBytes(4).toString('hex')}`;
    const notes: PaymentNotes = {
      userId,
      addressId: address.id,
      cartId,
      paymentMethod: data.paymentMethod,
      couponCode,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingCost: totals.shippingCost,
      total: totals.total,
      items,
    };

    // Razorpay notes only accept scalar values; keep the full snapshot in Prisma.
    const razorpayNotes = {
      userId,
      addressId: address.id,
      cartId,
      paymentMethod: data.paymentMethod,
      couponCode: couponCode || '',
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingCost: totals.shippingCost,
      total: totals.total,
      items: JSON.stringify(items),
    };

    const razorpayOrder = (await getRazorpay().orders.create({
      amount,
      currency,
      receipt,
      notes: razorpayNotes,
    })) as { id: string };

    await prisma.payment.create({
      data: {
        userId,
        razorpayOrderId: razorpayOrder.id,
        amount,
        currency,
        status: PaymentGatewayStatus.CREATED,
        receipt,
        notes: notes as unknown as Prisma.InputJsonValue,
      },
    });

    return {
      orderId: razorpayOrder.id,
      amount,
      currency,
      keyId: getRazorpayKeyId(),
    };
  },

  async verify(userId: string, data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) {
    if (!env.razorpayKeySecret) throw new AppError('Razorpay is not configured on the server', 500);

    const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: data.razorpayOrderId } });
    if (!payment || payment.userId !== userId) throw new AppError('Payment not found', 404);

    if (!verifyPaymentSignature(data.razorpayOrderId, data.razorpayPaymentId, data.razorpaySignature, env.razorpayKeySecret)) {
      throw new AppError('Invalid payment signature', 400);
    }

    if (payment.razorpayPaymentId && payment.razorpayPaymentId !== data.razorpayPaymentId) {
      throw new AppError('Payment id does not match this order', 400);
    }

    if (payment.status === PaymentGatewayStatus.REFUNDED) throw new AppError('Payment was refunded', 409);
    if (payment.status === PaymentGatewayStatus.PAID) {
      return {
        success: true,
        orderId: payment.orderId,
        paymentId: payment.razorpayPaymentId || data.razorpayPaymentId,
        amount: payment.amount,
      };
    }

    const settled = await this.settlePayment(payment.id, {
      status: PaymentGatewayStatus.PAID,
      razorpayPaymentId: data.razorpayPaymentId,
      razorpaySignature: data.razorpaySignature,
    });

    if (!settled) throw new AppError('Payment not found after settlement', 500);
    return {
      success: true,
      orderId: settled.orderId,
      paymentId: settled.razorpayPaymentId || data.razorpayPaymentId,
      amount: settled.amount,
    };
  },

  /** Shared by Checkout verification and webhooks. Safe to call more than once. */
  async settlePayment(
    paymentId: string,
    input: PaymentUpdate & { status: 'PAID' | 'FAILED' },
  ) {
    return prisma.$transaction(async (tx) => {
      const current = await tx.payment.findUnique({ where: { id: paymentId } });
      if (!current) throw new AppError('Payment not found', 404);

      const data: Prisma.PaymentUpdateInput = {
        status: input.status,
        ...(input.razorpayPaymentId ? { razorpayPaymentId: input.razorpayPaymentId } : {}),
        ...(input.razorpaySignature !== undefined ? { razorpaySignature: input.razorpaySignature } : {}),
      };

      if (input.status === PaymentGatewayStatus.PAID) {
        const claimed = await tx.payment.updateMany({
          where: { id: paymentId, status: { in: [PaymentGatewayStatus.CREATED, PaymentGatewayStatus.FAILED] } },
          data,
        });

        if (claimed.count === 0) {
          const latest = await tx.payment.findUnique({ where: { id: paymentId } });
          if (latest?.status !== PaymentGatewayStatus.PAID) throw new AppError('Payment state conflict', 409);
          if (!latest.orderId) await createOrderFromPayment(tx, latest);
          return tx.payment.findUnique({ where: { id: paymentId } });
        }

        if (!current.orderId) await createOrderFromPayment(tx, current);
      } else {
        // Never downgrade a paid payment from a late payment.failed webhook.
        await tx.payment.updateMany({
          where: { id: paymentId, status: PaymentGatewayStatus.CREATED },
          data,
        });
      }

      return tx.payment.findUnique({ where: { id: paymentId } });
    });
  },

  async handleWebhook(rawBody: Buffer, signature: string | undefined) {
    if (!env.razorpayWebhookSecret) throw new AppError('Razorpay webhook is not configured', 500);
    if (!signature || !verifyWebhookSignature(rawBody, signature, env.razorpayWebhookSecret)) {
      throw new AppError('Invalid webhook signature', 400);
    }

    let event: z.infer<typeof webhookSchema>;
    try {
      event = webhookSchema.parse(JSON.parse(rawBody.toString('utf8')));
    } catch {
      throw new AppError('Invalid webhook payload', 400);
    }

    const alreadyProcessed = await prisma.webhookEvent.findUnique({ where: { id: event.id } });
    if (alreadyProcessed) return { received: true, duplicate: true };

    const entity = event.payload.payment?.entity;
    if (event.event === 'payment.captured' || event.event === 'payment.failed') {
      if (!entity) throw new AppError('Webhook payload is missing payment details', 400);

      const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: entity.order_id } });
      if (!payment) throw new AppError('Payment not found for webhook', 404);

      await this.settlePayment(payment.id, {
        status: event.event === 'payment.captured' ? PaymentGatewayStatus.PAID : PaymentGatewayStatus.FAILED,
        razorpayPaymentId: entity.id,
        razorpaySignature: entity.signature,
      });
    }

    try {
      await prisma.webhookEvent.create({
        data: {
          id: event.id,
          event: event.event,
          status: ['payment.captured', 'payment.failed'].includes(event.event) ? 'PROCESSED' : 'IGNORED',
          payload: event as unknown as Prisma.InputJsonValue,
        },
      });
    } catch (error) {
      // A concurrent delivery already recorded the same event id.
      if (isUniqueViolation(error)) return { received: true, duplicate: true };
      throw error;
    }

    return { received: true, duplicate: false };
  },
};
