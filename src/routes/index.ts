import express from 'express';
const router = express.Router();
import authRoutes from './auth.js';
import userRoutes from './users.js';
import employeeRoutes from './employees.js';
import employerRoutes from './employers.js';
import jobRoutes from './jobs.js';
import applicationRoutes from './applications.js';
import savedJobRoutes from './savedJobs.js';
import notificationRoutes from './notifications.js';
import subscriptionRoutes from './subscriptions.js';
import uploadRoutes from './upload.js';


// Health check endpoint
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'AyuFinders Jobs API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/employees', employeeRoutes);
router.use('/employers', employerRoutes);
router.use('/jobs', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/saved-jobs', savedJobRoutes);
router.use('/notifications', notificationRoutes);
router.use('/', subscriptionRoutes);
router.use('/upload', uploadRoutes);

export default router;