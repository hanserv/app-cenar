import express from 'express';
import {
	getIndex,
	getCreate,
	postCreate,
	getEdit,
	postEdit,
	getDelete,
	postDelete,
} from '../../controllers/client/AddressController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {addressValidator} from '../../validators/address-validator.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.CLIENT));

const createViewData = (req) => ({
	pageTitle: 'New address',
	address: {
		name: req.body.name,
		description: req.body.description,
	},
});

const editViewData = (req) => ({
	pageTitle: 'Edit address',
	address: {
		_id: req.body.id,
		name: req.body.name,
		description: req.body.description,
	},
});

router.get('/', (req, res) => res.redirect('/client/addresses/index'));
router.get('/index', getIndex);

router.get('/create', getCreate);
router.post(
	'/create',
	addressValidator,
	validate('client/address/create', createViewData),
	postCreate,
);

router.get('/edit/:id', getEdit);
router.post(
	'/edit',
	addressValidator,
	validate('client/address/edit', editViewData),
	postEdit,
);

router.get('/delete/:id', getDelete);
router.post('/delete', postDelete);

export default router;
