import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {hashPassword} from '../utils/password-helper.js';
import {isValidId} from '../utils/id-helper.js';

const ADMIN_FIELDS =
	'firstName lastName userName idCard email isActive isDefaultAdmin';

const getDuplicateField = (error) => {
	if (error?.code !== 11000) return null;

	const keyPattern = error.keyPattern ?? {};

	if ('email' in keyPattern) return 'email';
	if ('userName' in keyPattern) return 'userName';

	return null;
};

const isProtectedTarget = (administrator, actingUser) =>
	administrator.isDefaultAdmin ||
	String(administrator._id) === String(actingUser?._id);

export const isProtectedAdministrator = isProtectedTarget;

export const findAdministrators = () =>
	appContext.Users.find({role: ROLES.ADMIN})
		.select(ADMIN_FIELDS)
		.sort({firstName: 1, lastName: 1})
		.lean();

export const findAdministratorById = async (administratorId) => {
	if (!isValidId(administratorId)) return null;

	return appContext.Users.findOne({
		_id: administratorId,
		role: ROLES.ADMIN,
	})
		.select(ADMIN_FIELDS)
		.lean();
};

export const createAdministrator = async ({
	firstName,
	lastName,
	idCard,
	email,
	userName,
	password,
}) => {
	try {
		const administrator = await appContext.Users.create({
			role: ROLES.ADMIN,
			firstName: firstName.trim(),
			lastName: lastName.trim(),
			idCard: idCard.trim(),
			email: email.trim(),
			userName: userName.trim(),
			passwordHash: await hashPassword(password),
			isActive: true,
		});

		return {administrator};
	} catch (error) {
		const duplicateField = getDuplicateField(error);

		if (duplicateField) return {duplicateField};

		throw error;
	}
};

export const updateAdministrator = async (
	administratorId,
	{firstName, lastName, idCard, email, userName, password},
	actingUser,
) => {
	const administrator = await findAdministratorById(administratorId);

	if (!administrator) return null;

	if (isProtectedTarget(administrator, actingUser)) {
		return {protected: true};
	}

	const update = {
		firstName: firstName.trim(),
		lastName: lastName.trim(),
		idCard: idCard.trim(),
		email: email.trim(),
		userName: userName.trim(),
	};

	if (password) {
		update.passwordHash = await hashPassword(password);
	}

	try {
		const updated = await appContext.Users.findOneAndUpdate(
			{_id: administratorId, role: ROLES.ADMIN},
			{$set: update},
			{returnDocument: 'after'},
		)
			.select(ADMIN_FIELDS)
			.lean();

		return updated ? {administrator: updated} : null;
	} catch (error) {
		const duplicateField = getDuplicateField(error);

		if (duplicateField) return {duplicateField};

		throw error;
	}
};

export const toggleAdministratorStatus = async (
	administratorId,
	actingUser,
) => {
	const administrator = await findAdministratorById(administratorId);

	if (!administrator) return null;

	if (isProtectedTarget(administrator, actingUser)) {
		return {protected: true};
	}

	const update = administrator.isActive
		? {$set: {isActive: false}}
		: {$set: {isActive: true}, $unset: {activationToken: ''}};

	const updated = await appContext.Users.findOneAndUpdate(
		{_id: administratorId, role: ROLES.ADMIN},
		update,
		{returnDocument: 'after'},
	)
		.select(ADMIN_FIELDS)
		.lean();

	return updated ? {administrator: updated} : null;
};
