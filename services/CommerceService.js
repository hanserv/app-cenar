import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {UPLOAD_FOLDERS} from '../constants/upload.js';
import {isValidId} from '../utils/id-helper.js';
import {deleteFile} from './FileService.js';

export const findCommerceByUserId = (userId) =>
	appContext.Commerces.findOne({userId}).lean();

export const findActiveCommerceById = async (commerceId) => {
	const id = String(commerceId ?? '');

	if (!isValidId(id)) return null;

	const commerce = await appContext.Commerces.findById(id)
		.select('userId name logoFileName commerceTypeId')
		.lean();

	if (!commerce) return null;

	const isActive = await appContext.Users.exists({
		_id: commerce.userId,
		role: ROLES.COMMERCE,
		isActive: true,
	});

	return isActive ? commerce : null;
};

export const findCommerceTypeName = async (commerceTypeId) => {
	const commerceType = await appContext.CommerceTypes.findById(commerceTypeId)
		.select('name')
		.lean();

	return commerceType?.name ?? '';
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findActiveCommerceUserIds = async () => {
	const users = await appContext.Users.find({
		role: ROLES.COMMERCE,
		isActive: true,
	})
		.select('_id')
		.lean();

	return users.map((user) => user._id);
};

export const findActiveCommercesByType = async (
	commerceTypeId,
	searchText = '',
) => {
	const activeUserIds = await findActiveCommerceUserIds();
	const filter = {
		commerceTypeId,
		userId: {$in: activeUserIds},
	};

	if (searchText) {
		filter.name = new RegExp(escapeRegExp(searchText), 'i');
	}

	return appContext.Commerces.find(filter)
		.select('name logoFileName')
		.sort({name: 1})
		.lean();
};

export const countActiveCommercesByType = async (commerceTypeId) => {
	const activeUserIds = await findActiveCommerceUserIds();

	return appContext.Commerces.countDocuments({
		commerceTypeId,
		userId: {$in: activeUserIds},
	});
};

export const updateCommerceProfile = async (
	userId,
	commerceId,
	{openingTime, closingTime, phone, email, logoFileName},
) => {
	const currentCommerce = await appContext.Commerces.findOne({
		_id: commerceId,
		userId,
	})
		.select('logoFileName')
		.lean();

	if (!currentCommerce) return null;

	const currentUser = await appContext.Users.findOne({
		_id: userId,
		role: ROLES.COMMERCE,
	})
		.select('phone email')
		.lean();

	if (!currentUser) return null;

	const restoreUser = () =>
		appContext.Users.updateOne(
			{_id: userId},
			{$set: {phone: currentUser.phone, email: currentUser.email}},
		);

	const user = await appContext.Users.findOneAndUpdate(
		{_id: userId, role: ROLES.COMMERCE},
		{$set: {phone: phone.trim(), email}},
		{returnDocument: 'after'},
	)
		.select('phone email')
		.lean();

	if (!user) return null;

	let commerce;

	try {
		const commerceUpdate = {
			openingTime: openingTime.trim(),
			closingTime: closingTime.trim(),
		};

		if (logoFileName) {
			commerceUpdate.logoFileName = logoFileName;
		}

		commerce = await appContext.Commerces.findOneAndUpdate(
			{_id: commerceId, userId},
			{$set: commerceUpdate},
			{returnDocument: 'after'},
		).lean();
	} catch (error) {
		await restoreUser();
		throw error;
	}

	if (!commerce) {
		await restoreUser();
		return null;
	}

	if (
		logoFileName &&
		currentCommerce.logoFileName &&
		currentCommerce.logoFileName !== logoFileName
	) {
		await deleteFile(UPLOAD_FOLDERS.LOGOS, currentCommerce.logoFileName);
	}

	return {user, commerce};
};
