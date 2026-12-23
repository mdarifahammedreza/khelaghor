import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { apiRouter } from './routes';

// Build the app without calling listen(), so tests can import it.
export const app = express();

// Render sits behind a proxy. Without this, Express thinks the request is http and won't set Secure cookies.
app.set('trust proxy', 1);

app.use(helmet());
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
  // Only needed in local dev. In production the browser calls the API through the Next.js rewrite (same origin).
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
}
app.use(express.json({ limit: '100kb' }));
// SSLCommerz callbacks send form-urlencoded bodies.
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/', (_req, res) => {
  res.json({ status: 'ok', name: 'KhelaGhor API' });
});

app.use('/api', apiRouter);

app.use(notFound);
app.use(errorHandler);
