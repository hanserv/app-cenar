import express from 'express';
import {
	getIndex,
	getEdit,
	postEdit,
} from '../../controllers/admin/ConfigurationController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {configurationValidator} from '../../validators/configuration-validator.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.ADMIN));

const editViewData = (req) => ({
	pageTitle: 'Edit configuration',
	itbis: req.body.itbis,
});

router.get('/', (req, res) => res.redirect('/admin/configuration/index'));
router.get('/index', getIndex);
router.get('/edit', getEdit);
router.post(
	'/edit',
	configurationValidator,
	validate('admin/configuration/edit', editViewData),
	postEdit,
);

export default router;
