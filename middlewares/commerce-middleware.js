import {findCommerceByUserId} from '../services/CommerceService.js';

export const loadCommerce = async (req, res, next) => {
	try {
		const commerce = await findCommerceByUserId(req.user._id);

		if (!commerce) {
			return next(new Error('The logged commerce user has no profile.'));
		}

		req.commerce = commerce;

		next();
	} catch (error) {
		next(error);
	}
};
