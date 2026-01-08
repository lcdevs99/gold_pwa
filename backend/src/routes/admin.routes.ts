import { Router } from 'express';
import { getAllUsers, updateUserStatus, getLogs } from '../controllers/adminController';
import {
  getAllAppointments,
  adjustAppointmentStatus,
  editAppointmentDetails,
} from '../controllers/appointmentController';
import { authMiddleware } from '../middlewares/authMiddlewares';
import { adminMiddleware } from '../middlewares/adminMiddlewares';

const router = Router();

// Usuários
router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.put('/users/:id/status', authMiddleware, adminMiddleware, updateUserStatus);

// Logs
router.get('/logs', authMiddleware, adminMiddleware, getLogs);

// Agendamentos
router.get('/appointments', authMiddleware, adminMiddleware, getAllAppointments);
router.put('/appointments/:id/status', authMiddleware, adminMiddleware, adjustAppointmentStatus);
router.put('/appointments/:id', authMiddleware, adminMiddleware, editAppointmentDetails);

export default router;

