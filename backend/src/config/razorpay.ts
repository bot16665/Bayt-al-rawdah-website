import Razorpay from 'razorpay';
import { env } from './env';
import { AppError } from '../utils/AppError';

let razorpayClient: Razorpay | null = null;

/** Server-only Razorpay client. Created lazily so OTP login keeps working without gateway keys. */
export function getRazorpay(): Razorpay {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    throw new AppError('Razorpay is not configured on the server', 500);
  }

  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }

  return razorpayClient;
}

/** Public key id is safe to return to the browser; the key secret is not. */
export function getRazorpayKeyId(): string {
  if (!env.razorpayKeyId) {
    throw new AppError('Razorpay is not configured on the server', 500);
  }
  return env.razorpayKeyId;
}
