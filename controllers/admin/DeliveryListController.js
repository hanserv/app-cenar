import {
	findDeliveriesWithOrderCounts,
	toggleUserStatus,
} from '../../services/UserService.js';
import {ROLES} from '../../constants/roles.js';
import {ADMIN_MESSAGES} from '../../constants/messages.js';

const INDEX_PATH = '/admin/deliveries';

export const getIndex = async (req, res, next) => {
	try {
		const deliveryList = await findDeliveriesWithOrderCounts();

		res.render('admin/deliveries/index', {
			pageTitle: 'Deliveries',
			deliveryList,
			hasDeliveries: deliveryList.length > 0,
			usesStatusModal: true,
		});
	} catch (error) {
		next(error);
	}
};

export const postToggleStatus = async (req, res, next) => {
	try {
		const user = await toggleUserStatus(req.body.id, ROLES.DELIVERY, req.user);

		if (!user) {
			req.flash('error', ADMIN_MESSAGES.USER_NOT_FOUND);

			return res.redirect(INDEX_PATH);
		}

		req.flash(
			'success',
			user.isActive
				? ADMIN_MESSAGES.USER_ACTIVATED
				: ADMIN_MESSAGES.USER_INACTIVATED,
		);

		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};
