import {ORDER_STATUS} from '../../constants/order-status.js';
import {DELIVERY_MESSAGES} from '../../constants/messages.js';
import {
	completeOrder,
	findDeliveryOrderDetail,
} from '../../services/OrderService.js';

const HOME_PATH = '/delivery/home';

export const getDetail = async (req, res, next) => {
	try {
		const detail = await findDeliveryOrderDetail(req.params.id, req.user._id);

		if (!detail) {
			req.flash('error', DELIVERY_MESSAGES.ORDER_NOT_FOUND);
			return res.redirect(HOME_PATH);
		}

		res.render('delivery/order/detail', {
			pageTitle: 'Order detail',
			order: detail.order,
			commerce: detail.commerce,
			canComplete: detail.order.status === ORDER_STATUS.IN_PROGRESS,
		});
	} catch (error) {
		next(error);
	}
};

export const postComplete = async (req, res, next) => {
	try {
		const result = await completeOrder(req.body.id, req.user._id);

		if (result.status !== 'completed') {
			req.flash('error', DELIVERY_MESSAGES.ORDER_CANNOT_BE_COMPLETED);
			return res.redirect(HOME_PATH);
		}

		req.flash('success', DELIVERY_MESSAGES.ORDER_COMPLETED);
		res.redirect(`/delivery/orders/detail/${result.order._id}`);
	} catch (error) {
		next(error);
	}
};
