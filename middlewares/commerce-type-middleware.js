import {AUTH_MESSAGES} from '../constants/messages.js';
import {anyCommerceTypeExists} from '../services/CommerceTypeService.js';

export const requireCommerceTypes = async (req, res, next) => {
	try {
		const exists = await anyCommerceTypeExists();

		if (exists) return next();

		req.flash('error', AUTH_MESSAGES.NO_COMMERCE_TYPES);
		res.redirect('/auth/register-commerce');
	} catch (error) {
		next(error);
	}
};
