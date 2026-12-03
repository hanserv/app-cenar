import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {ORDER_STATUS} from '../constants/order-status.js';
import {UPLOAD_FOLDERS} from '../constants/upload.js';
import {isValidId} from '../utils/id-helper.js';
import {deleteFile} from './FileService.js';

const normalize = (value) =>
	typeof value === 'string' ? value.trim().toLowerCase() : '';

const withExclusion = (filter, excludeId) =>
	isValidId(excludeId) ? {...filter, _id: {$ne: excludeId}} : filter;

const getUserFields = 'firstName lastName phone email isActive';

const getOrderCounts = async (match, groupField) => {
	const rows = await appContext.Orders.aggregate([
		{$match: match},
		{$group: {_id: `$${groupField}`, count: {$sum: 1}}},
	]);

	return new Map(rows.map((row) => [String(row._id), row.count]));
};

const addOrderCounts = (users, counts) =>
	users.map((user) => ({
		...user,
		orderCount: counts.get(String(user._id)) ?? 0,
	}));

export const emailExists = async (email, excludeId) =>
	Boolean(
		await appContext.Users.exists(
			withExclusion({email: normalize(email)}, excludeId),
		),
	);

export const userNameExists = async (userName, excludeId) =>
	Boolean(
		await appContext.Users.exists(
			withExclusion({userName: normalize(userName)}, excludeId),
		),
	);

export const findByIdentifier = (identifier) => {
	const normalized = normalize(identifier);

	return appContext.Users.findOne({
		$or: [{email: normalized}, {userName: normalized}],
	}).lean();
};

export const findClientsWithOrderCounts = async () => {
	const clients = await appContext.Users.find({role: ROLES.CLIENT})
		.select(getUserFields)
		.sort({firstName: 1, lastName: 1})
		.lean();

	const counts = await getOrderCounts({}, 'clientId');

	return addOrderCounts(clients, counts);
};

export const findDeliveriesWithOrderCounts = async () => {
	const deliveries = await appContext.Users.find({role: ROLES.DELIVERY})
		.select(getUserFields)
		.sort({firstName: 1, lastName: 1})
		.lean();

	const counts = await getOrderCounts(
		{status: ORDER_STATUS.COMPLETED},
		'deliveryId',
	);

	return addOrderCounts(deliveries, counts);
};

export const findCommercesWithOrderCounts = async () => {
	const commerces = await appContext.Commerces.find()
		.select('name logoFileName openingTime closingTime userId')
		.sort({name: 1})
		.lean();

	const users = await appContext.Users.find({
		_id: {$in: commerces.map((commerce) => commerce.userId)},
	})
		.select('phone email isActive')
		.lean();

	const usersById = new Map(users.map((user) => [String(user._id), user]));
	const counts = await getOrderCounts({}, 'commerceId');

	return commerces.map((commerce) => ({
		...commerce,
		user: usersById.get(String(commerce.userId)) ?? null,
		orderCount: counts.get(String(commerce._id)) ?? 0,
	}));
};

const PERSONAL_PROFILE_FIELDS =
	'firstName lastName phone email userName photoFileName';

export const updatePersonalProfile = async (
	userId,
	{firstName, lastName, phone},
	newPhotoFileName,
) => {
	if (!isValidId(String(userId))) return null;

	const currentUser = await appContext.Users.findById(userId)
		.select('photoFileName')
		.lean();

	if (!currentUser) return null;

	const update = {
		firstName: firstName.trim(),
		lastName: lastName.trim(),
		phone: phone.trim(),
	};

	if (newPhotoFileName) {
		update.photoFileName = newPhotoFileName;
	}

	const user = await appContext.Users.findByIdAndUpdate(
		userId,
		{$set: update},
		{returnDocument: 'after'},
	)
		.select(PERSONAL_PROFILE_FIELDS)
		.lean();

	if (!user) return null;

	if (
		newPhotoFileName &&
		currentUser.photoFileName &&
		currentUser.photoFileName !== newPhotoFileName
	) {
		await deleteFile(UPLOAD_FOLDERS.PROFILES, currentUser.photoFileName);
	}

	return user;
};

export const toggleUserStatus = async (userId, expectedRole, actingUser) => {
	if (!isValidId(userId)) return null;

	const user = await appContext.Users.findOne({
		_id: userId,
		role: expectedRole,
	}).lean();

	if (!user || String(user._id) === String(actingUser?._id)) return null;

	const update = user.isActive
		? {$set: {isActive: false}}
		: {$set: {isActive: true}, $unset: {activationToken: ''}};

	return appContext.Users.findOneAndUpdate(
		{_id: userId, role: expectedRole},
		update,
		{returnDocument: 'after'},
	)
		.select('firstName lastName isActive')
		.lean();
};
