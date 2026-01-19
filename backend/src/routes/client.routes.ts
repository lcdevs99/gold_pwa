import { Router } from 'express';
import {
  getProfile,
  getMyAppointments,
  getMyLogs,
  createMyAppointment,
  updateProfile,
} from '../controllers/clientController';
import { updateMyAppointmentStatus } from '../controllers/appointmentController';
import { authMiddleware } from '../middlewares/authMiddlewares';
import { clientMiddleware } from '../middlewares/clientMiddlewares';

const router = Router();

router.get('/profile', authMiddleware, clientMiddleware, getProfile);
router.put('/profile', authMiddleware, clientMiddleware, updateProfile);
router.get('/logs', authMiddleware, clientMiddleware, getMyLogs);

router.get('/appointments', authMiddleware, clientMiddleware, getMyAppointments);
router.post('/appointments', authMiddleware, clientMiddleware, createMyAppointment);

router.put(
  '/appointments/:id/status',
  authMiddleware,
  clientMiddleware,
  updateMyAppointmentStatus
);

export default router;