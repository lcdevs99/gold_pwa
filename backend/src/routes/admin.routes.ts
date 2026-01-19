import { Router } from 'express';
import {
  getAllUsers,
  updateUserStatus,
  updateUserPermissions,
  getLogs,
} from '../controllers/adminController';
import {
  getAllAppointments,
  adjustAppointmentStatus,
  editAppointmentDetails,
} from '../controllers/appointmentController';
import { authMiddleware } from '../middlewares/authMiddlewares';
import { adminMiddleware } from '../middlewares/adminMiddlewares';

const router = Router();

router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.put('/users/:id/status', authMiddleware, adminMiddleware, updateUserStatus);
router.put('/users/:id/permissoes', authMiddleware, adminMiddleware, updateUserPermissions);

router.get('/logs', authMiddleware, adminMiddleware, getLogs);

router.get('/appointments', authMiddleware, adminMiddleware, getAllAppointments);
router.put('/appointments/:id/status', authMiddleware, adminMiddleware, adjustAppointmentStatus);
router.put('/appointments/:id', authMiddleware, adminMiddleware, editAppointmentDetails);

export default router;