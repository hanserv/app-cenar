import express from 'express';
import {
	getDetail,
	getIndex,
	postCreate,
} from '../../controllers/client/OrderController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {validateWithRedirect} from '../../middlewares/validate-middleware.js';
import {orderValidator} from '../../validators/order-validator.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.CLIENT));

const redirectCheckout = () => '/client/checkout';

router.post(
	'/create',
	orderValidator,
	validateWithRedirect(redirectCheckout),
	postCreate,
);
router.get('/index', getIndex);
router.get('/detail/:id', getDetail);

export default router;
