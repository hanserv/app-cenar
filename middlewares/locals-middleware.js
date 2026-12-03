import {ROLES, ROLE_HOME_PATHS} from '../constants/roles.js';

export const localsMiddleware = (req, res, next) => {
	const role = req.session.role ?? null;

	res.locals.currentPath = req.path;
	res.locals.isAdmin = role === ROLES.ADMIN;
	res.locals.isClient = role === ROLES.CLIENT;
	res.locals.isDelivery = role === ROLES.DELIVERY;
	res.locals.isCommerce = role === ROLES.COMMERCE;
	res.locals.homePath = ROLE_HOME_PATHS[role] ?? '/';
	res.locals.hasMenu = role !== null;
	res.locals.successMessages = req.flash('success');
	res.locals.errorMessages = req.flash('error');

	next();
};
