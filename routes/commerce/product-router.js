import express from 'express';
import {
	getIndex,
	getCreate,
	postCreate,
	getEdit,
	postEdit,
	getDelete,
	postDelete,
} from '../../controllers/commerce/ProductController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {loadCommerce} from '../../middlewares/commerce-middleware.js';
import {createImageUpload} from '../../middlewares/upload-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {
	productCreateValidator,
	productEditValidator,
} from '../../validators/product-validator.js';
import {findCategoriesForSelect} from '../../services/CategoryService.js';
import {findOwnedProduct} from '../../services/ProductService.js';
import {COMMERCE_MESSAGES} from '../../constants/messages.js';
import {UPLOAD_FOLDERS} from '../../constants/upload.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.COMMERCE), loadCommerce);

const createViewData = async (req) => {
	const categoryList = await findCategoriesForSelect(
		req.commerce._id,
		req.body.categoryId,
	);

	return {
		pageTitle: 'New product',
		isEdit: false,
		categoryList,
		hasCategories: categoryList.length > 0,
		noCategoriesMessage: COMMERCE_MESSAGES.NO_CATEGORIES,
		product: {
			name: req.body.name,
			description: req.body.description,
			price: req.body.price,
			categoryId: req.body.categoryId,
		},
	};
};

const editViewData = async (req) => {
	const currentProduct = await findOwnedProduct(req.body.id, req.commerce._id);
	const categoryList = await findCategoriesForSelect(
		req.commerce._id,
		req.body.categoryId,
	);

	return {
		pageTitle: 'Edit product',
		isEdit: true,
		categoryList,
		product: {
			_id: req.body.id,
			name: req.body.name,
			description: req.body.description,
			price: req.body.price,
			categoryId: req.body.categoryId,
			imageFileName: currentProduct?.imageFileName,
		},
	};
};

router.get('/', (req, res) => res.redirect('/commerce/products/index'));
router.get('/index', getIndex);

router.get('/create', getCreate);
router.post(
	'/create',
	createImageUpload({folder: UPLOAD_FOLDERS.PRODUCTS}),
	productCreateValidator,
	validate('commerce/product/create', createViewData),
	postCreate,
);

router.get('/edit/:id', getEdit);
router.post(
	'/edit',
	createImageUpload({folder: UPLOAD_FOLDERS.PRODUCTS}),
	productEditValidator,
	validate('commerce/product/edit', editViewData),
	postEdit,
);

router.get('/delete/:id', getDelete);
router.post('/delete', postDelete);

export default router;
