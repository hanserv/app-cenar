import {findOrdersForCommerce} from '../../services/OrderService.js';

export const getHome = async (req, res, next) => {
	try {
		const orderList = await findOrdersForCommerce(req.commerce._id);

		res.render('commerce/home/index', {
			pageTitle: 'Commerce home',
			commerce: req.commerce,
			orderList,
			hasOrders: orderList.length > 0,
		});
	} catch (error) {
		next(error);
	}
};
