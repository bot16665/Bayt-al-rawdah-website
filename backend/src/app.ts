import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import routes from './routes';

export const app = express();

app.use(
  cors({
    // Allow configured browser origins; server-to-server webhooks send no Origin header.
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  }),
);

// Razorpay signs the exact raw JSON bytes. This must be registered before express.json().
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

app.use(express.json());

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);
