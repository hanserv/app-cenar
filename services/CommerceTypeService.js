import appContext from '../context/AppContext.js';
import {ORDER_STATUS} from '../constants/order-status.js';
import {ROLES} from '../constants/roles.js';
import {UPLOAD_FOLDERS} from '../constants/upload.js';
import {deleteFile} from './FileService.js';
import {isValidId} from '../utils/id-helper.js';

const COMMERCE_TYPE_FIELDS = 'name description iconFileName';

export const findAllCommerceTypes = () =>
	appContext.CommerceTypes.find().sort({name: 1}).lean();

export const anyCommerceTypeExists = () => appContext.CommerceTypes.exists({});

export const commerceTypeExists = async (commerceTypeId) => {
	if (!isValidId(commerceTypeId)) return false;

	return Boolean(await appContext.CommerceTypes.exists({_id: commerceTypeId}));
};

export const findCommerceTypesWithCounts = () =>
	appContext.CommerceTypes.aggregate([
		{
			$lookup: {
				from: 'commerces',
				localField: '_id',
				foreignField: 'commerceTypeId',
				as: 'commerces',
			},
		},
		{$addFields: {commerceCount: {$size: '$commerces'}}},
		{
			$project: {
				name: 1,
				description: 1,
				iconFileName: 1,
				commerceCount: 1,
			},
		},
		{$sort: {name: 1}},
	]);

export const findCommerceTypeById = async (commerceTypeId) => {
	if (!isValidId(commerceTypeId)) return null;

	return appContext.CommerceTypes.findById(commerceTypeId)
		.select(COMMERCE_TYPE_FIELDS)
		.lean();
};

export const findCommerceTypeWithCommerceCount = async (commerceTypeId) => {
	const commerceType = await findCommerceTypeById(commerceTypeId);

	if (!commerceType) return null;

	const commerceCount = await appContext.Commerces.countDocuments({
		commerceTypeId,
	});

	return {...commerceType, commerceCount};
};

export const createCommerceType = ({name, description, iconFileName}) =>
	appContext.CommerceTypes.create({
		name: name.trim(),
		description: description.trim(),
		iconFileName,
	});

export const updateCommerceType = async (
	commerceTypeId,
	{name, description, iconFileName},
) => {
	const commerceType = await findCommerceTypeById(commerceTypeId);

	if (!commerceType) return null;

	const update = {
		name: name.trim(),
		description: description.trim(),
	};

	if (iconFileName) {
		update.iconFileName = iconFileName;
	}

	const updatedCommerceType = await appContext.CommerceTypes.findOneAndUpdate(
		{_id: commerceTypeId},
		{$set: update},
		{returnDocument: 'after'},
	)
		.select(COMMERCE_TYPE_FIELDS)
		.lean();

	if (!updatedCommerceType) return null;

	if (
		iconFileName &&
		commerceType.iconFileName &&
		commerceType.iconFileName !== iconFileName
	) {
		await deleteFile(UPLOAD_FOLDERS.ICONS, commerceType.iconFileName);
	}

	return updatedCommerceType;
};

export const deleteWithCascade = async (commerceTypeId) => {
	const commerceType = await findCommerceTypeById(commerceTypeId);

	if (!commerceType) return null;

	const commerces = await appContext.Commerces.find({commerceTypeId}).lean();
	const commerceIds = commerces.map((commerce) => commerce._id);
	const commerceUserIds = commerces
		.map((commerce) => commerce.userId)
		.filter(Boolean);
	const commerceLogoFileNames = commerces
		.map((commerce) => commerce.logoFileName)
		.filter(Boolean);

	const products = await appContext.Products.find({
		commerceId: {$in: commerceIds},
	})
		.select('imageFileName')
		.lean();
	const productImageFileNames = products
		.map((product) => product.imageFileName)
		.filter(Boolean);

	const inProgressOrders = await appContext.Orders.find({
		commerceId: {$in: commerceIds},
		status: ORDER_STATUS.IN_PROGRESS,
		deliveryId: {$ne: null},
	})
		.select('deliveryId')
		.lean();
	const deliveryIds = [
		...new Set(inProgressOrders.map((order) => String(order.deliveryId))),
	];

	if (deliveryIds.length > 0) {
		await appContext.Users.updateMany(
			{_id: {$in: deliveryIds}, role: ROLES.DELIVERY},
			{$set: {isAvailable: true}},
		);
	}

	await appContext.Orders.deleteMany({commerceId: {$in: commerceIds}});
	await appContext.Favorites.deleteMany({commerceId: {$in: commerceIds}});
	await appContext.Products.deleteMany({commerceId: {$in: commerceIds}});
	await appContext.Categories.deleteMany({commerceId: {$in: commerceIds}});
	await appContext.Commerces.deleteMany({_id: {$in: commerceIds}});
	await appContext.Users.deleteMany({_id: {$in: commerceUserIds}});

	await Promise.all([
		...commerceLogoFileNames.map((fileName) =>
			deleteFile(UPLOAD_FOLDERS.LOGOS, fileName),
		),
		...productImageFileNames.map((fileName) =>
			deleteFile(UPLOAD_FOLDERS.PRODUCTS, fileName),
		),
		deleteFile(UPLOAD_FOLDERS.ICONS, commerceType.iconFileName),
	]);

	await appContext.CommerceTypes.deleteOne({_id: commerceTypeId});

	return commerceType;
};
