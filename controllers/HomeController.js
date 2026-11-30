import {ROLE_HOME_PATHS} from '../constants/roles.js';

export const getIndex = (req, res) => {
	res.redirect(ROLE_HOME_PATHS[req.session.role] ?? '/auth/login');
};
