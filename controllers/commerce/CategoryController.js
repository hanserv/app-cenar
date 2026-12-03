import {
	createCategory,
	deleteOwnedCategory,
	findCategoryWithProductCount,
	findCategoriesWithProductCounts,
	findOwnedCategory,
	updateOwnedCategory,
} from '../../services/CategoryService.js';
import {COMMERCE_MESSAGES} from '../../constants/messages.js';

const INDEX_PATH = '/commerce/categories/index';

const redirectNotFound = (req, res) => {
	req.flash('error', COMMERCE_MESSAGES.CATEGORY_NOT_FOUND);
	res.redirect(INDEX_PATH);
};

export const getIndex = async (req, res, next) => {
	try {
		const categoryList = await findCategoriesWithProductCounts(
			req.commerce._id,
		);

		res.render('commerce/category/index', {
			pageTitle: 'My categories',
			categoryList,
			hasCategories: categoryList.length > 0,
		});
	} catch (error) {
		next(error);
	}
};

export const getCreate = (req, res) => {
	res.render('commerce/category/create', {pageTitle: 'New category'});
};

export const postCreate = async (req, res, next) => {
	try {
		await createCategory(req.commerce._id, {
			name: req.body.name,
			description: req.body.description,
		});

		req.flash('success', COMMERCE_MESSAGES.CATEGORY_CREATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};

export const getEdit = async (req, res, next) => {
	try {
		const category = await findOwnedCategory(req.params.id, req.commerce._id);

		if (!category) return redirectNotFound(req, res);

		res.render('commerce/category/edit', {
			pageTitle: 'Edit category',
			category,
		});
	} catch (error) {
		next(error);
	}
};

export const postEdit = async (req, res, next) => {
	try {
		const category = await updateOwnedCategory(req.body.id, req.commerce._id, {
			name: req.body.name,
			description: req.body.description,
		});

		if (!category) return redirectNotFound(req, res);

		req.flash('success', COMMERCE_MESSAGES.CATEGORY_UPDATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};

export const getDelete = async (req, res, next) => {
	try {
		const category = await findCategoryWithProductCount(
			req.params.id,
			req.commerce._id,
		);

		if (!category) return redirectNotFound(req, res);

		const hasProducts = category.productCount > 0;

		res.render('commerce/category/delete', {
			pageTitle: 'Delete category',
			category,
			hasProducts,
			blockedMessage: hasProducts
				? COMMERCE_MESSAGES.CATEGORY_HAS_PRODUCTS(category.productCount)
				: '',
		});
	} catch (error) {
		next(error);
	}
};

export const postDelete = async (req, res, next) => {
	try {
		const result = await deleteOwnedCategory(req.body.id, req.commerce._id);

		if (!result) return redirectNotFound(req, res);

		if (result.productCount > 0) {
			req.flash(
				'error',
				COMMERCE_MESSAGES.CATEGORY_HAS_PRODUCTS(result.productCount),
			);
			return res.redirect(INDEX_PATH);
		}

		req.flash('success', COMMERCE_MESSAGES.CATEGORY_DELETED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};
