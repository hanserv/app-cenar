import {
	addFavorite,
	findActiveFavoriteCommerces,
	removeFavorite,
} from '../../services/FavoriteService.js';
import {CLIENT_MESSAGES} from '../../constants/messages.js';
import {safeClientReturnTo} from '../../utils/redirect-helper.js';

export const getIndex = async (req, res, next) => {
	try {
		const favorites = await findActiveFavoriteCommerces(req.user._id);

		res.render('client/favorite/index', {
			pageTitle: 'My favorites',
			favorites,
			hasFavorites: favorites.length > 0,
		});
	} catch (error) {
		next(error);
	}
};

export const postAdd = async (req, res, next) => {
	try {
		const commerce = await addFavorite(req.user._id, req.body.commerceId);

		if (!commerce) {
			req.flash('error', CLIENT_MESSAGES.COMMERCE_NOT_FOUND);
		} else {
			req.flash('success', CLIENT_MESSAGES.FAVORITE_ADDED);
		}

		res.redirect(safeClientReturnTo(req.body.returnTo));
	} catch (error) {
		next(error);
	}
};

export const postRemove = async (req, res, next) => {
	try {
		await removeFavorite(req.user._id, req.body.commerceId);

		req.flash('success', CLIENT_MESSAGES.FAVORITE_REMOVED);
		res.redirect(safeClientReturnTo(req.body.returnTo));
	} catch (error) {
		next(error);
	}
};
