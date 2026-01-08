import { Router } from 'express';
import { getProfile, getMyAppointments, getMyLogs, createMyAppointment } from '../controllers/clientController';
import { authMiddleware } from '../middlewares/authMiddlewares';
import { clientMiddleware } from '../middlewares/clientMiddlewares';

const router = Router();

// Todas as rotas do cliente precisam estar autenticadas e com role client
router.use(authMiddleware, clientMiddleware);

// Perfil do cliente
router.get('/profile', getProfile);

// Agendamentos do cliente
router.get('/appointments', getMyAppointments);
router.post('/appointments', createMyAppointment); // 🚀 cliente cria agendamento

// Logs do cliente
router.get('/logs', getMyLogs);

export default router;