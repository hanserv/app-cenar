import {refreshCart, startCartForCommerce} from '../../services/CartService.js';
import {findActiveCommerceById} from '../../services/CommerceService.js';
import {findProductsGroupedByCategory} from '../../services/ProductService.js';
import {CLIENT_MESSAGES} from '../../constants/messages.js';

const HOME_PATH = '/client/home';

export const getCatalog = async (req, res, next) => {
	try {
		const commerce = await findActiveCommerceById(req.params.commerceId);

		if (!commerce) {
			req.flash('error', CLIENT_MESSAGES.COMMERCE_NOT_FOUND);
			return res.redirect(HOME_PATH);
		}

		startCartForCommerce(req.session, commerce._id);

		const cart = await refreshCart(req.session);
		const categoryGroups = await findProductsGroupedByCategory(commerce._id);
		const cartProductIds = new Set(cart.productIds);
		const productGroups = categoryGroups.map((category) => ({
			...category,
			products: category.products.map((product) => ({
				...product,
				isInCart: cartProductIds.has(String(product._id)),
			})),
		}));

		res.render('client/catalog/index', {
			pageTitle: commerce.name,
			commerce,
			productGroups,
			hasProducts: productGroups.length > 0,
			cart,
		});
	} catch (error) {
		next(error);
	}
};
