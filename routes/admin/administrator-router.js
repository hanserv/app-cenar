import express from 'express';
import {
	buildAdministratorViewData,
	getIndex,
	getCreate,
	postCreate,
	getEdit,
	postEdit,
	postToggleStatus,
} from '../../controllers/admin/AdministratorController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {
	administratorCreateValidator,
	administratorEditValidator,
} from '../../validators/administrator-validator.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.ADMIN));

const createViewData = (req) => ({
	pageTitle: 'New administrator',
	administrator: buildAdministratorViewData(req.body),
});

const editViewData = (req) => ({
	pageTitle: 'Edit administrator',
	administrator: buildAdministratorViewData(req.body),
});

router.get('/', (req, res) => res.redirect('/admin/administrators/index'));
router.get('/index', getIndex);
router.get('/create', getCreate);
router.post(
	'/create',
	administratorCreateValidator,
	validate('admin/administrators/create', createViewData),
	postCreate,
);

router.get('/edit/:id', getEdit);
router.post(
	'/edit',
	administratorEditValidator,
	validate('admin/administrators/edit', editViewData),
	postEdit,
);

router.post('/toggle-status', postToggleStatus);

export default router;
