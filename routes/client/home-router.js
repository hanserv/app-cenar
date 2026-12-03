import express from 'express';
import {getHome} from '../../controllers/client/ClientHomeController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.CLIENT));

router.get('/home', getHome);

export default router;
