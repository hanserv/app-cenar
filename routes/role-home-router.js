import express from 'express';
import {getRoleHome} from '../controllers/RoleHomeController.js';
import {requireAuth, requireRole} from '../middlewares/auth-middleware.js';
import {ROLES} from '../constants/roles.js';

const router = express.Router();

router.get('/client/home', requireAuth, requireRole(ROLES.CLIENT), getRoleHome);

router.get(
	'/commerce/home',
	requireAuth,
	requireRole(ROLES.COMMERCE),
	getRoleHome,
);

router.get(
	'/delivery/home',
	requireAuth,
	requireRole(ROLES.DELIVERY),
	getRoleHome,
);

router.get('/admin/home', requireAuth, requireRole(ROLES.ADMIN), getRoleHome);

export default router;
