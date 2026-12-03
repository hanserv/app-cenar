import appContext from '../context/AppContext.js';
import {isValidId} from '../utils/id-helper.js';

const CATEGORY_FIELDS = 'name description';

export const findCategoriesWithProductCounts = async (commerceId) => {
	const categories = await appContext.Categories.find({commerceId})
		.sort({createdAt: -1})
		.lean();

	const counts = await appContext.Products.aggregate([
		{$match: {commerceId}},
		{$group: {_id: '$categoryId', count: {$sum: 1}}},
	]);

	const countByCategory = new Map(
		counts.map((row) => [String(row._id), row.count]),
	);

	return categories.map((category) => ({
		...category,
		productCount: countByCategory.get(String(category._id)) ?? 0,
	}));
};

export const findCategoriesByCommerce = (commerceId) =>
	appContext.Categories.find({commerceId})
		.select(CATEGORY_FIELDS)
		.sort({name: 1})
		.lean();

export const findCategoriesForSelect = async (commerceId, selectedId) => {
	const categoryList = await findCategoriesByCommerce(commerceId);

	return categoryList.map((category) => ({
		...category,
		isSelected: String(category._id) === String(selectedId ?? ''),
	}));
};

export const commerceHasCategories = (commerceId) =>
	appContext.Categories.exists({commerceId});

export const categoryBelongsToCommerce = async (categoryId, commerceId) => {
	if (!isValidId(categoryId)) return false;

	return Boolean(
		await appContext.Categories.exists({_id: categoryId, commerceId}),
	);
};

export const findOwnedCategory = async (categoryId, commerceId) => {
	if (!isValidId(categoryId)) return null;

	return appContext.Categories.findOne({_id: categoryId, commerceId}).lean();
};

export const countProductsInCategory = (categoryId, commerceId) =>
	appContext.Products.countDocuments({categoryId, commerceId});

export const findCategoryWithProductCount = async (categoryId, commerceId) => {
	const category = await findOwnedCategory(categoryId, commerceId);

	if (!category) return null;

	const productCount = await countProductsInCategory(categoryId, commerceId);

	return {...category, productCount};
};

export const createCategory = (commerceId, {name, description}) =>
	appContext.Categories.create({
		commerceId,
		name: name.trim(),
		description: description.trim(),
	});

export const updateOwnedCategory = async (
	categoryId,
	commerceId,
	{name, description},
) => {
	if (!isValidId(categoryId)) return null;

	return appContext.Categories.findOneAndUpdate(
		{_id: categoryId, commerceId},
		{
			name: name.trim(),
			description: description.trim(),
		},
		{returnDocument: 'after'},
	).lean();
};

export const deleteOwnedCategory = async (categoryId, commerceId) => {
	const category = await findOwnedCategory(categoryId, commerceId);

	if (!category) return null;

	const productCount = await countProductsInCategory(categoryId, commerceId);

	if (productCount > 0) return {category, productCount};

	const deletedCategory = await appContext.Categories.findOneAndDelete({
		_id: categoryId,
		commerceId,
	}).lean();

	if (!deletedCategory) return null;

	const productCountAfterDelete = await countProductsInCategory(
		categoryId,
		commerceId,
	);

	if (productCountAfterDelete > 0) {
		await appContext.Categories.create({
			_id: deletedCategory._id,
			commerceId: deletedCategory.commerceId,
			name: deletedCategory.name,
			description: deletedCategory.description,
		});

		return {category: deletedCategory, productCount: productCountAfterDelete};
	}

	return {category: deletedCategory, productCount: 0};
};
