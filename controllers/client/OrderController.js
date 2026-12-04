import {clearCart, readCart} from '../../services/CartService.js';
import {
	createOrder,
	findClientOrderDetail,
	findOrdersForClient,
} from '../../services/OrderService.js';
import {CLIENT_MESSAGES} from '../../constants/messages.js';

const HOME_PATH = '/client/home';
const INDEX_PATH = '/client/orders/index';
const CHECKOUT_PATH = '/client/checkout';

export const postCreate = async (req, res, next) => {
	try {
		const result = await createOrder(
			req.user._id,
			readCart(req.session),
			req.body.addressId,
		);

		if (result.status === 'empty') {
			req.flash('error', CLIENT_MESSAGES.ORDER_EMPTY);
			return res.redirect(HOME_PATH);
		}

		if (result.status === 'invalidAddress') {
			req.flash('error', CLIENT_MESSAGES.SELECT_VALID_ADDRESS);
			return res.redirect(CHECKOUT_PATH);
		}

		clearCart(req.session);
		req.flash('success', CLIENT_MESSAGES.ORDER_PLACED);
		res.redirect(HOME_PATH);
	} catch (error) {
		next(error);
	}
};

export const getIndex = async (req, res, next) => {
	try {
		const orderList = await findOrdersForClient(req.user._id);

		res.render('client/order/index', {
			pageTitle: 'My orders',
			orderList,
			hasOrders: orderList.length > 0,
		});
	} catch (error) {
		next(error);
	}
};

export const getDetail = async (req, res, next) => {
	try {
		const detail = await findClientOrderDetail(req.params.id, req.user._id);

		if (!detail) {
			req.flash('error', CLIENT_MESSAGES.ORDER_NOT_FOUND);
			return res.redirect(INDEX_PATH);
		}

		res.render('client/order/detail', {
			pageTitle: 'Order detail',
			order: detail.order,
			commerce: detail.commerce,
		});
	} catch (error) {
		next(error);
	}
};
