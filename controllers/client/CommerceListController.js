import {
	countActiveCommercesByType,
	findActiveCommercesByType,
} from '../../services/CommerceService.js';
import {findCommerceTypeById} from '../../services/CommerceTypeService.js';
import {findFavoriteCommerceIds} from '../../services/FavoriteService.js';
import {CLIENT_MESSAGES} from '../../constants/messages.js';

const HOME_PATH = '/client/home';

const getSearchText = (query) =>
	typeof query === 'string' ? query.trim() : '';

export const getCommerceList = async (req, res, next) => {
	try {
		const commerceType = await findCommerceTypeById(req.params.typeId);

		if (!commerceType) {
			req.flash('error', CLIENT_MESSAGES.COMMERCE_TYPE_NOT_FOUND);
			return res.redirect(HOME_PATH);
		}

		const searchText = getSearchText(req.query.q);
		const [commerceList, commerceCount] = await Promise.all([
			findActiveCommercesByType(commerceType._id, searchText),
			countActiveCommercesByType(commerceType._id),
		]);
		const favoriteIds = await findFavoriteCommerceIds(
			req.user._id,
			commerceList.map((commerce) => commerce._id),
		);
		const favoriteIdSet = new Set(favoriteIds.map(String));
		const commerces = commerceList.map((commerce) => ({
			...commerce,
			isFavorite: favoriteIdSet.has(String(commerce._id)),
		}));

		res.render('client/commerce/index', {
			pageTitle: commerceType.name,
			commerceType,
			commerces,
			hasCommerces: commerces.length > 0,
			searchText,
			isSearching: searchText.length > 0,
			commerceCount,
			commerceCountLabel: `${commerceCount} ${
				commerceCount === 1 ? 'commerce' : 'commerces'
			}`,
			returnTo: req.originalUrl,
		});
	} catch (error) {
		next(error);
	}
};
