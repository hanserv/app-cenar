import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {isValidId} from '../utils/id-helper.js';

export const findFavoriteCommerceIds = async (clientId, commerceIds) => {
	if (commerceIds.length === 0) return [];

	const favorites = await appContext.Favorites.find({
		clientId,
		commerceId: {$in: commerceIds},
	})
		.select('commerceId')
		.lean();

	return favorites.map((favorite) => favorite.commerceId);
};

export const findActiveFavoriteCommerces = async (clientId) => {
	const favorites = await appContext.Favorites.find({clientId})
		.sort({createdAt: -1})
		.lean();

	if (favorites.length === 0) return [];

	const commerceIds = favorites.map((favorite) => favorite.commerceId);
	const commerces = await appContext.Commerces.find({
		_id: {$in: commerceIds},
	})
		.select('name logoFileName userId')
		.lean();

	const activeUsers = await appContext.Users.find({
		_id: {$in: commerces.map((commerce) => commerce.userId)},
		role: ROLES.COMMERCE,
		isActive: true,
	})
		.select('_id')
		.lean();

	const activeUserIds = new Set(activeUsers.map((user) => String(user._id)));
	const commercesById = new Map(
		commerces.map((commerce) => [String(commerce._id), commerce]),
	);

	return favorites
		.map((favorite) => commercesById.get(String(favorite.commerceId)))
		.filter(
			(commerce) => commerce && activeUserIds.has(String(commerce.userId)),
		);
};

export const addFavorite = async (clientId, commerceId) => {
	if (!isValidId(commerceId)) return null;

	const commerce = await appContext.Commerces.findById(commerceId)
		.select('userId')
		.lean();

	if (!commerce) return null;

	const activeCommerce = await appContext.Users.exists({
		_id: commerce.userId,
		role: ROLES.COMMERCE,
		isActive: true,
	});

	if (!activeCommerce) return null;

	try {
		await appContext.Favorites.updateOne(
			{clientId, commerceId},
			{$setOnInsert: {clientId, commerceId}},
			{upsert: true},
		);
	} catch (error) {
		if (error?.code !== 11000) throw error;
	}

	return commerce;
};

export const removeFavorite = async (clientId, commerceId) => {
	if (!isValidId(commerceId)) return;

	await appContext.Favorites.deleteOne({clientId, commerceId});
};
