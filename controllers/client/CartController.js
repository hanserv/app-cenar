import {addProduct, removeProduct} from '../../services/CartService.js';
import {CLIENT_MESSAGES} from '../../constants/messages.js';

const HOME_PATH = '/client/home';

const catalogPath = (commerceId) =>
	commerceId ? `/client/commerces/${commerceId}/catalog` : HOME_PATH;

export const postAdd = async (req, res, next) => {
	try {
		const result = await addProduct(req.session, req.body.productId);

		if (result.status === 'already') {
			req.flash('error', CLIENT_MESSAGES.PRODUCT_ALREADY_IN_ORDER);
		}

		if (result.status === 'unavailable') {
			req.flash('error', CLIENT_MESSAGES.PRODUCT_NOT_AVAILABLE);
		}

		res.redirect(catalogPath(result.commerceId));
	} catch (error) {
		next(error);
	}
};

export const postRemove = async (req, res, next) => {
	try {
		const result = removeProduct(req.session, req.body.productId);

		res.redirect(catalogPath(result.commerceId));
	} catch (error) {
		next(error);
	}
};
