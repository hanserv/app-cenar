import express from 'express';
import {getHome} from '../../controllers/commerce/CommerceHomeController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {loadCommerce} from '../../middlewares/commerce-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.COMMERCE), loadCommerce);

router.get('/', getHome);

export default router;
