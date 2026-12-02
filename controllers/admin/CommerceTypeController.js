import {
	createCommerceType,
	deleteWithCascade,
	findCommerceTypeById,
	findCommerceTypeWithCommerceCount,
	findCommerceTypesWithCounts,
	updateCommerceType,
} from '../../services/CommerceTypeService.js';
import {discardUploadedFiles} from '../../services/FileService.js';
import {ADMIN_MESSAGES} from '../../constants/messages.js';

const INDEX_PATH = '/admin/commerce-types/index';

const redirectNotFound = (req, res) => {
	req.flash('error', ADMIN_MESSAGES.COMMERCE_TYPE_NOT_FOUND);
	res.redirect(INDEX_PATH);
};

export const getIndex = async (req, res, next) => {
	try {
		const commerceTypeList = await findCommerceTypesWithCounts();

		res.render('admin/commerce-types/index', {
			pageTitle: 'Commerce types',
			commerceTypeList,
			hasCommerceTypes: commerceTypeList.length > 0,
		});
	} catch (error) {
		next(error);
	}
};

export const getCreate = (req, res) => {
	res.render('admin/commerce-types/create', {
		pageTitle: 'New commerce type',
		isEdit: false,
	});
};

export const postCreate = async (req, res, next) => {
	try {
		await createCommerceType({
			name: req.body.name,
			description: req.body.description,
			iconFileName: req.file?.filename,
		});

		req.flash('success', ADMIN_MESSAGES.COMMERCE_TYPE_CREATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};

export const getEdit = async (req, res, next) => {
	try {
		const commerceType = await findCommerceTypeById(req.params.id);

		if (!commerceType) return redirectNotFound(req, res);

		res.render('admin/commerce-types/edit', {
			pageTitle: 'Edit commerce type',
			commerceType,
			isEdit: true,
		});
	} catch (error) {
		next(error);
	}
};

export const postEdit = async (req, res, next) => {
	try {
		const commerceType = await updateCommerceType(req.body.id, {
			name: req.body.name,
			description: req.body.description,
			iconFileName: req.file?.filename,
		});

		if (!commerceType) {
			await discardUploadedFiles(req);
			return redirectNotFound(req, res);
		}

		req.flash('success', ADMIN_MESSAGES.COMMERCE_TYPE_UPDATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};

export const getDelete = async (req, res, next) => {
	try {
		const commerceType = await findCommerceTypeWithCommerceCount(req.params.id);

		if (!commerceType) return redirectNotFound(req, res);

		res.render('admin/commerce-types/delete', {
			pageTitle: 'Delete commerce type',
			commerceType,
		});
	} catch (error) {
		next(error);
	}
};

export const postDelete = async (req, res, next) => {
	try {
		const commerceType = await deleteWithCascade(req.body.id);

		if (!commerceType) return redirectNotFound(req, res);

		req.flash('success', ADMIN_MESSAGES.COMMERCE_TYPE_DELETED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};
