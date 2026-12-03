import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {UPLOAD_FOLDERS} from '../constants/upload.js';
import {deleteFile} from './FileService.js';

export const findCommerceByUserId = (userId) =>
	appContext.Commerces.findOne({userId}).lean();

export const findCommerceTypeName = async (commerceTypeId) => {
	const commerceType = await appContext.CommerceTypes.findById(commerceTypeId)
		.select('name')
		.lean();

	return commerceType?.name ?? '';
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
