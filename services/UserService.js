import appContext from '../context/AppContext.js';

const normalize = (value) =>
	typeof value === 'string' ? value.trim().toLowerCase() : '';

export const emailExists = async (email) =>
	Boolean(await appContext.Users.exists({email: normalize(email)}));

export const userNameExists = async (userName) =>
	Boolean(await appContext.Users.exists({userName: normalize(userName)}));

export const findByIdentifier = (identifier) => {
	const normalized = normalize(identifier);

	return appContext.Users.findOne({
		$or: [{email: normalized}, {userName: normalized}],
	}).lean();
};
