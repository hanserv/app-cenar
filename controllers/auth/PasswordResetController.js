import {
	requestPasswordReset,
	findValidResetToken,
	resetPassword,
} from '../../services/AuthService.js';
import {AUTH_MESSAGES} from '../../constants/messages.js';

const LOGIN_PATH = '/auth/login';
const FORGOT_PASSWORD_PATH = '/auth/forgot-password';

export const getForgotPassword = (req, res) => {
	res.render('auth/forgot-password', {
		pageTitle: 'Forgot your password',
		hideNavbar: true,
	});
};

export const postForgotPassword = async (req, res, next) => {
	try {
		await requestPasswordReset(req.body.identifier);

		req.flash('success', AUTH_MESSAGES.RESET_REQUESTED);
		res.redirect(LOGIN_PATH);
	} catch (error) {
		next(error);
	}
};

export const getResetPassword = async (req, res, next) => {
	try {
		const user = await findValidResetToken(req.params.token);

		if (!user) {
			req.flash('error', AUTH_MESSAGES.RESET_INVALID);
			return res.redirect(FORGOT_PASSWORD_PATH);
		}

		res.render('auth/reset-password', {
			pageTitle: 'Reset password',
			hideNavbar: true,
			token: req.params.token,
		});
	} catch (error) {
		next(error);
	}
};

export const postResetPassword = async (req, res, next) => {
	try {
		const user = await resetPassword(req.body.token, req.body.password);

		if (!user) {
			req.flash('error', AUTH_MESSAGES.RESET_INVALID);
			return res.redirect(FORGOT_PASSWORD_PATH);
		}

		req.flash('success', AUTH_MESSAGES.PASSWORD_CHANGED);
		res.redirect(LOGIN_PATH);
	} catch (error) {
		next(error);
	}
};
