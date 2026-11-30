import appContext from '../context/AppContext.js';
import {ROLE_HOME_PATHS} from '../constants/roles.js';
import {AUTH_MESSAGES} from '../constants/messages.js';
import {regenerateSession} from '../utils/session-helper.js';

export const requireAuth = async (req, res, next) => {
	try {
		if (!req.session.userId) return res.redirect('/auth/login');

		const user = await appContext.Users.findById(req.session.userId)
			.select('-passwordHash -activationToken -resetToken -resetTokenExpiresAt')
			.lean();

		if (!user || !user.isActive) {
			await regenerateSession(req);
			req.flash('error', AUTH_MESSAGES.INACTIVE_ACCOUNT);

			return res.redirect('/auth/login');
		}

		req.user = user;
		res.locals.currentUser = user;

		next();
	} catch (error) {
		next(error);
	}
};

export const requireRole =
	(...allowedRoles) =>
	(req, res, next) => {
		if (allowedRoles.includes(req.user.role)) return next();

		req.flash('error', AUTH_MESSAGES.ACCESS_DENIED);
		res.redirect(ROLE_HOME_PATHS[req.user.role] ?? '/auth/login');
	};

export const redirectIfAuthenticated = (req, res, next) => {
	if (!req.session.userId) return next();

	res.redirect(ROLE_HOME_PATHS[req.session.role] ?? '/');
};
