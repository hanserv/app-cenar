import appContext from '../context/AppContext.js';
import {comparePassword, hashPassword} from '../utils/password-helper.js';
import {generateToken, isValidToken} from '../utils/token-helper.js';
import {buildAppUrl} from '../utils/url-helper.js';
import {sendTemplateMail} from './MailService.js';
import {findByIdentifier} from './UserService.js';

const RESET_TOKEN_DURATION_MS = 1000 * 60 * 60;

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

export const activateAccount = async (token) => {
	if (!isValidToken(token)) return null;

	return appContext.Users.findOneAndUpdate(
		{activationToken: token, isActive: false},
		{
			$set: {isActive: true},
			$unset: {activationToken: ''},
		},
		{returnDocument: 'after'},
	).lean();
};

export const requestPasswordReset = async (identifier) => {
	const user = await findByIdentifier(identifier);

	if (!user) return;

	const resetToken = generateToken();
	const resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_DURATION_MS);

	await appContext.Users.updateOne(
		{_id: user._id},
		{resetToken, resetTokenExpiresAt},
	);

	const resetUrl = buildAppUrl(`/auth/reset-password/${resetToken}`);
	const name = user.firstName || user.email;

	try {
		await sendTemplateMail({
			to: user.email,
			subject: 'Reset your AppCenar password',
			template: 'password-reset',
			data: {name, resetUrl},
			text: `Hello ${name}.\n\nWe received a request to reset your AppCenar password. Open this link to choose a new password:\n${resetUrl}\n\nThe link expires in one hour. If you did not request it, ignore this message.\n\nAppCenar`,
		});
	} catch (error) {
		console.error(
			`The password reset email for ${user.email} could not be sent:`,
			error.message,
		);
	}
};

export const findValidResetToken = async (token) => {
	if (!isValidToken(token)) return null;

	return appContext.Users.findOne({
		resetToken: token,
		resetTokenExpiresAt: {$gt: new Date()},
	}).lean();
};

export const resetPassword = async (token, password) => {
	const user = await findValidResetToken(token);

	if (!user) return null;

	const passwordHash = await hashPassword(password);

	return appContext.Users.findOneAndUpdate(
		{
			_id: user._id,
			resetToken: token,
			resetTokenExpiresAt: {$gt: new Date()},
		},
		{
			$set: {passwordHash},
			$unset: {resetToken: '', resetTokenExpiresAt: ''},
		},
		{returnDocument: 'after'},
	).lean();
};
