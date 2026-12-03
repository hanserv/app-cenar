import appContext from '../context/AppContext.js';
import {UPLOAD_FOLDERS} from '../constants/upload.js';
import {deleteFile} from './FileService.js';
import {isValidId} from '../utils/id-helper.js';

const PRODUCT_FIELDS = 'name description price categoryId imageFileName';

const roundPrice = (price) => Math.round(Number(price) * 100) / 100;

const imageIsUsedByOrder = async (fileName) => {
	if (!fileName) return false;

	return Boolean(
		await appContext.Orders.exists({'items.imageFileName': fileName}),
	);
};

export const findProductsWithCategories = (commerceId) =>
	appContext.Products.aggregate([
		{$match: {commerceId}},
		{
			$lookup: {
				from: 'categories',
				localField: 'categoryId',
				foreignField: '_id',
				as: 'category',
			},
		},
		{$unwind: {path: '$category', preserveNullAndEmptyArrays: true}},
		{
			$project: {
				name: 1,
				description: 1,
				price: 1,
				categoryId: 1,
				imageFileName: 1,
				categoryName: {$ifNull: ['$category.name', '']},
			},
		},
		{$sort: {name: 1}},
	]);

export const findOwnedProduct = async (productId, commerceId) => {
	if (!isValidId(productId)) return null;

	return appContext.Products.findOne({_id: productId, commerceId})
		.select(PRODUCT_FIELDS)
		.lean();
};

export const createProduct = (
	commerceId,
	{name, description, price, categoryId, imageFileName},
) =>
	appContext.Products.create({
		commerceId,
		categoryId,
		name: name.trim(),
		description: description.trim(),
		price: roundPrice(price),
		imageFileName,
	});

export const updateOwnedProduct = async (
	productId,
	commerceId,
	{name, description, price, categoryId, imageFileName},
) => {
	if (!isValidId(productId)) return null;

	const currentProduct = await appContext.Products.findOne({
		_id: productId,
		commerceId,
	})
		.select('imageFileName')
		.lean();

	if (!currentProduct) return null;

	const update = {
		name: name.trim(),
		description: description.trim(),
		price: roundPrice(price),
		categoryId,
	};

	if (imageFileName) {
		update.imageFileName = imageFileName;
	}

	const product = await appContext.Products.findOneAndUpdate(
		{_id: productId, commerceId},
		{$set: update},
		{returnDocument: 'after'},
	).lean();

	if (!product) return null;

	if (
		imageFileName &&
		currentProduct.imageFileName &&
		currentProduct.imageFileName !== imageFileName &&
		!(await imageIsUsedByOrder(currentProduct.imageFileName))
	) {
		await deleteFile(UPLOAD_FOLDERS.PRODUCTS, currentProduct.imageFileName);
	}

	return product;
};

export const deleteOwnedProduct = async (productId, commerceId) => {
	if (!isValidId(productId)) return null;

	const product = await appContext.Products.findOneAndDelete({
		_id: productId,
		commerceId,
	}).lean();

	if (!product) return null;

	if (
		product.imageFileName &&
		!(await imageIsUsedByOrder(product.imageFileName))
	) {
		await deleteFile(UPLOAD_FOLDERS.PRODUCTS, product.imageFileName);
	}

	return product;
};
