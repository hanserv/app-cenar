import {
	createProduct,
	deleteOwnedProduct,
	findOwnedProduct,
	findProductsWithCategories,
	updateOwnedProduct,
} from '../../services/ProductService.js';
import {findCategoriesForSelect} from '../../services/CategoryService.js';
import {discardUploadedFiles} from '../../services/FileService.js';
import {COMMERCE_MESSAGES} from '../../constants/messages.js';

const INDEX_PATH = '/commerce/products/index';

const redirectNotFound = (req, res) => {
	req.flash('error', COMMERCE_MESSAGES.PRODUCT_NOT_FOUND);
	res.redirect(INDEX_PATH);
};

export const getIndex = async (req, res, next) => {
	try {
		const productList = await findProductsWithCategories(req.commerce._id);

		res.render('commerce/product/index', {
			pageTitle: 'My products',
			productList,
			hasProducts: productList.length > 0,
		});
	} catch (error) {
		next(error);
	}
};

export const getCreate = async (req, res, next) => {
	try {
		const categoryList = await findCategoriesForSelect(req.commerce._id);

		res.render('commerce/product/create', {
			pageTitle: 'New product',
			categoryList,
			hasCategories: categoryList.length > 0,
			noCategoriesMessage: COMMERCE_MESSAGES.NO_CATEGORIES,
		});
	} catch (error) {
		next(error);
	}
};

export const postCreate = async (req, res, next) => {
	try {
		await createProduct(req.commerce._id, {
			name: req.body.name,
			description: req.body.description,
			price: req.body.price,
			categoryId: req.body.categoryId,
			imageFileName: req.file?.filename,
		});

		req.flash('success', COMMERCE_MESSAGES.PRODUCT_CREATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};

export const getEdit = async (req, res, next) => {
	try {
		const product = await findOwnedProduct(req.params.id, req.commerce._id);

		if (!product) return redirectNotFound(req, res);

		const categoryList = await findCategoriesForSelect(
			req.commerce._id,
			product.categoryId,
		);

		res.render('commerce/product/edit', {
			pageTitle: 'Edit product',
			isEdit: true,
			product: {
				...product,
				categoryId: String(product.categoryId),
			},
			categoryList,
		});
	} catch (error) {
		next(error);
	}
};

export const postEdit = async (req, res, next) => {
	try {
		const product = await updateOwnedProduct(req.body.id, req.commerce._id, {
			name: req.body.name,
			description: req.body.description,
			price: req.body.price,
			categoryId: req.body.categoryId,
			imageFileName: req.file?.filename,
		});

		if (!product) {
			await discardUploadedFiles(req);
			return redirectNotFound(req, res);
		}

		req.flash('success', COMMERCE_MESSAGES.PRODUCT_UPDATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};

export const getDelete = async (req, res, next) => {
	try {
		const product = await findOwnedProduct(req.params.id, req.commerce._id);

		if (!product) return redirectNotFound(req, res);

		res.render('commerce/product/delete', {
			pageTitle: 'Delete product',
			product,
		});
	} catch (error) {
		next(error);
	}
};

export const postDelete = async (req, res, next) => {
	try {
		const product = await deleteOwnedProduct(req.body.id, req.commerce._id);

		if (!product) return redirectNotFound(req, res);

		req.flash('success', COMMERCE_MESSAGES.PRODUCT_DELETED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};
