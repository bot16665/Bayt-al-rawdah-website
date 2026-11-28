import { createHmac, timingSafeEqual } from 'crypto';

function verifyHmac(payload: string, signature: string, secret: string): boolean {
  if (!secret || !signature) return false;

  const expected = createHmac('sha256', secret).update(payload).digest();
  const received = Buffer.from(signature, 'hex');

  // timingSafeEqual throws when buffers have different lengths.
  if (received.length !== expected.length) return false;
  return timingSafeEqual(expected, received);
}

/** Razorpay Checkout signature: HMAC_SHA256(order_id|payment_id, key_secret). */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string, keySecret: string) {
  return verifyHmac(`${orderId}|${paymentId}`, signature, keySecret);
}

/** Razorpay webhook signature: HMAC_SHA256(raw_request_body, webhook_secret). */
export function verifyWebhookSignature(rawBody: Buffer | string, signature: string, webhookSecret: string) {
  return verifyHmac(typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8'), signature, webhookSecret);
}
