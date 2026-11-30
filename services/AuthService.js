import appContext from '../context/AppContext.js';
import {comparePassword} from '../utils/password-helper.js';

export const AUTH_RESULT = Object.freeze({
	OK: 'ok',
	INVALID: 'invalid',
	INACTIVE: 'inactive',
});

export const authenticate = async (identifier, password) => {
	const normalizedIdentifier = identifier.trim().toLowerCase();

	const user = await appContext.Users.findOne({
		$or: [{email: normalizedIdentifier}, {userName: normalizedIdentifier}],
	}).lean();

	if (!user || !(await comparePassword(password, user.passwordHash))) {
		return {
			result: AUTH_RESULT.INVALID,
		};
	}

	if (!user.isActive) {
		return {
			result: AUTH_RESULT.INACTIVE,
		};
	}

	return {
		result: AUTH_RESULT.OK,
		user,
	};
};
