import {findAddressesByClient} from '../../services/AddressService.js';
import {refreshCart} from '../../services/CartService.js';
import {getItbis} from '../../services/ConfigurationService.js';
import {calculateTotals} from '../../services/OrderService.js';
import {CLIENT_MESSAGES} from '../../constants/messages.js';

const HOME_PATH = '/client/home';

export const getCheckout = async (req, res, next) => {
	try {
		const cart = await refreshCart(req.session);

		if (cart.isEmpty) {
			req.flash('error', CLIENT_MESSAGES.ORDER_EMPTY);
			return res.redirect(HOME_PATH);
		}

		const [addressList, itbisPercentage] = await Promise.all([
			findAddressesByClient(req.user._id),
			getItbis(),
		]);
		const totals = calculateTotals(cart.subtotal, itbisPercentage);

		res.render('client/checkout/index', {
			pageTitle: 'Checkout',
			cart,
			addressList,
			hasAddresses: addressList.length > 0,
			totals,
			usesCheckoutScript: true,
		});
	} catch (error) {
		next(error);
	}
};
