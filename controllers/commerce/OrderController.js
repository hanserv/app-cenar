import {ORDER_STATUS} from '../../constants/order-status.js';
import {COMMERCE_MESSAGES} from '../../constants/messages.js';
import {
	assignDelivery,
	findCommerceOrderDetail,
} from '../../services/OrderService.js';

const HOME_PATH = '/commerce/home';
const detailPath = (id) => `/commerce/orders/detail/${id}`;

export const getDetail = async (req, res, next) => {
	try {
		const detail = await findCommerceOrderDetail(
			req.params.id,
			req.commerce._id,
		);

		if (!detail) {
			req.flash('error', COMMERCE_MESSAGES.ORDER_NOT_FOUND);
			return res.redirect(HOME_PATH);
		}

		res.render('commerce/order/detail', {
			pageTitle: 'Order detail',
			order: detail.order,
			commerce: detail.commerce,
			delivery: detail.delivery,
			canAssign: detail.order.status === ORDER_STATUS.PENDING,
		});
	} catch (error) {
		next(error);
	}
};

export const postAssign = async (req, res, next) => {
	try {
		const result = await assignDelivery(req.body.id, req.commerce._id);

		if (result.status === 'notFound') {
			req.flash('error', COMMERCE_MESSAGES.ORDER_NOT_FOUND);
			return res.redirect(HOME_PATH);
		}

		if (result.status === 'noDelivery') {
			req.flash('error', COMMERCE_MESSAGES.NO_DELIVERY_AVAILABLE);
			return res.redirect(detailPath(req.body.id));
		}

		if (result.status === 'cannotAssign') {
			req.flash('error', COMMERCE_MESSAGES.ORDER_CANNOT_BE_ASSIGNED);
			return res.redirect(detailPath(req.body.id));
		}

		req.flash('success', COMMERCE_MESSAGES.DELIVERY_ASSIGNED);
		res.redirect(detailPath(req.body.id));
	} catch (error) {
		next(error);
	}
};
