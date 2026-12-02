import express from 'express';
import {
	getIndex,
	postToggleStatus,
} from '../../controllers/admin/CommerceListController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get('/', getIndex);
router.post('/toggle-status', postToggleStatus);

export default router;
