import express from 'express';
import {
	getIndex,
	getCreate,
	postCreate,
	getEdit,
	postEdit,
	getDelete,
	postDelete,
} from '../../controllers/commerce/CategoryController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {loadCommerce} from '../../middlewares/commerce-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {categoryValidator} from '../../validators/category-validator.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.COMMERCE), loadCommerce);

const createViewData = (req) => ({
	pageTitle: 'New category',
	category: {
		name: req.body.name,
		description: req.body.description,
	},
});

const editViewData = (req) => ({
	pageTitle: 'Edit category',
	category: {
		_id: req.body.id,
		name: req.body.name,
		description: req.body.description,
	},
});

router.get('/', (req, res) => res.redirect('/commerce/categories/index'));
router.get('/index', getIndex);

router.get('/create', getCreate);
router.post(
	'/create',
	categoryValidator,
	validate('commerce/category/create', createViewData),
	postCreate,
);

router.get('/edit/:id', getEdit);
router.post(
	'/edit',
	categoryValidator,
	validate('commerce/category/edit', editViewData),
	postEdit,
);

router.get('/delete/:id', getDelete);
router.post('/delete', postDelete);

export default router;
