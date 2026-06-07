import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { env } from './config/env';
import { connectDB } from './config/db';
import apiRouter from './routes';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import analyticsRoutes from './routes/analytics.routes';
import { errorHandler } from './middlewares/error.middleware';
import screeningWorker from './modules/recruitment/queue/screening.worker';

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
  'https://bluhire-ai-frontend.vercel.app',
  'https://bluhire-ai.vercel.app'
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const isAllowed = allowedOrigins.includes(origin) || 
      (origin.endsWith('.vercel.app') && (origin.includes('bluhire-ai-frontend') || origin.includes('bluhire-ai')));
    if (isAllowed || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

import path from 'path';

// Route Definitions
import interviewRoutes from './routes/interview.routes';

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Public health and base routes
app.get('/', (req, res) => {
  res.send("BluHire-AI API is running");
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime()
  });
});

app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime()
  });
});

app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/interviews', interviewRoutes);
app.use('/api/v1', apiRouter);

// Error handling middleware
app.use(errorHandler);

// Start server
const startServer = async () => {
  await connectDB();
  screeningWorker.start();
  app.listen(env.PORT, () => {
    console.log('✅ Mongo Connected');
    console.log('✅ Attendance Routes Loaded');
    console.log('✅ Payroll Routes Loaded');
    console.log('✅ Employee Routes Loaded');
    console.log('✅ User Routes Loaded');
    console.log(`✅ Server Running on Port ${env.PORT}`);
  });
};

startServer();
