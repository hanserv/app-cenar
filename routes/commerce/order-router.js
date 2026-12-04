import express from 'express';
import {
	getDetail,
	postAssign,
} from '../../controllers/commerce/OrderController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {loadCommerce} from '../../middlewares/commerce-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.COMMERCE), loadCommerce);

router.get('/detail/:id', getDetail);
router.post('/assign', postAssign);

export default router;
