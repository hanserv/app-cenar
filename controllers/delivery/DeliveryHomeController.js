import {findOrdersForDelivery} from '../../services/OrderService.js';

export const getHome = async (req, res, next) => {
	try {
		const orderList = await findOrdersForDelivery(req.user._id);

		res.render('delivery/home/index', {
			pageTitle: 'Delivery home',
			orderList,
			hasOrders: orderList.length > 0,
			isAvailable: req.user.isAvailable,
		});
	} catch (error) {
		next(error);
	}
};
