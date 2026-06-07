import { Router } from 'express';
import { authenticate } from '../../../middlewares/auth.middleware';
import payrollRoutes from './payroll.routes';

const router = Router();

router.use(authenticate);
router.use('/', payrollRoutes);

export default router;
