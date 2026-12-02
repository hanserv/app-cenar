import express from 'express';
import {getHome} from '../../controllers/admin/AdminHomeController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get('/', (req, res) => res.redirect('/admin/home'));
router.get('/home', getHome);

export default router;
