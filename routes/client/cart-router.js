import express from 'express';
import {postAdd, postRemove} from '../../controllers/client/CartController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {validateWithRedirect} from '../../middlewares/validate-middleware.js';
import {cartValidator} from '../../validators/cart-validator.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.CLIENT));

const redirectHome = () => '/client/home';

router.post('/add', cartValidator, validateWithRedirect(redirectHome), postAdd);
router.post(
	'/remove',
	cartValidator,
	validateWithRedirect(redirectHome),
	postRemove,
);

export default router;
