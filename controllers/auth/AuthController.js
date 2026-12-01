import {
	authenticate,
	activateAccount,
	AUTH_RESULT,
} from '../../services/AuthService.js';
import {ROLE_HOME_PATHS} from '../../constants/roles.js';
import {AUTH_MESSAGES} from '../../constants/messages.js';
import {
	regenerateSession,
	saveSession,
	destroySession,
} from '../../utils/session-helper.js';

export const getLogin = (req, res) => {
	res.render('auth/login', {pageTitle: 'Log in', hideNavbar: true});
};

export const postLogin = async (req, res, next) => {
	try {
		const {result, user} = await authenticate(
			req.body.identifier,
			req.body.password,
		);

		if (result === AUTH_RESULT.INVALID) {
			req.flash('error', AUTH_MESSAGES.INVALID_CREDENTIALS);
			return res.redirect('/auth/login');
		}

		if (result === AUTH_RESULT.INACTIVE) {
			req.flash('error', AUTH_MESSAGES.INACTIVE_ACCOUNT);
			return res.redirect('/auth/login');
		}

		await regenerateSession(req);

		req.session.userId = user._id.toString();
		req.session.role = user.role;

		await saveSession(req);

		res.redirect(ROLE_HOME_PATHS[user.role]);
	} catch (error) {
		next(error);
	}
};

export const postLogout = async (req, res, next) => {
	try {
		await destroySession(req);
		res.redirect('/auth/login');
	} catch (error) {
		next(error);
	}
};

export const getActivate = async (req, res, next) => {
	try {
		const user = await activateAccount(req.params.token);

		if (!user) {
			req.flash('error', AUTH_MESSAGES.ACTIVATION_INVALID);
			return res.redirect('/auth/login');
		}

		req.flash('success', AUTH_MESSAGES.ACTIVATED);
		res.redirect('/auth/login');
	} catch (error) {
		next(error);
	}
};
