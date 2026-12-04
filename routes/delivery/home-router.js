import express from 'express';
import {getHome} from '../../controllers/delivery/DeliveryHomeController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.DELIVERY));

router.get('/', getHome);

export default router;
