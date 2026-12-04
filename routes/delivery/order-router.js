import express from 'express';
import {
	getDetail,
	postComplete,
} from '../../controllers/delivery/OrderController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.DELIVERY));

router.get('/detail/:id', getDetail);
router.post('/complete', postComplete);

export default router;
