import express from 'express';
import {getCheckout} from '../../controllers/client/CheckoutController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.CLIENT));

router.get('/', getCheckout);

export default router;
