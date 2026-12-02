import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';

const emptyCounter = () => ({active: 0, inactive: 0});

const startOfCurrentDay = () => {
	const now = new Date();

	return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const startOfNextDay = () => {
	const start = startOfCurrentDay();

	return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
};

const getUserCounters = (rows) => {
	const counters = {
		[ROLES.CLIENT]: emptyCounter(),
		[ROLES.DELIVERY]: emptyCounter(),
		[ROLES.COMMERCE]: emptyCounter(),
	};

	rows.forEach((row) => {
		const counter = counters[row._id.role];

		if (!counter) return;

		counter[row._id.isActive ? 'active' : 'inactive'] = row.count;
	});

	return counters;
};

export const getDashboardIndicators = async () => {
	const [userRows, orderRows, products] = await Promise.all([
		appContext.Users.aggregate([
			{
				$group: {
					_id: {role: '$role', isActive: '$isActive'},
					count: {$sum: 1},
				},
			},
		]),
		appContext.Orders.aggregate([
			{
				$facet: {
					total: [{$count: 'value'}],
					today: [
						{
							$match: {
								createdAt: {
									$gte: startOfCurrentDay(),
									$lt: startOfNextDay(),
								},
							},
						},
						{$count: 'value'},
					],
				},
			},
		]),
		appContext.Products.countDocuments(),
	]);

	const counters = getUserCounters(userRows);
	const orders = orderRows[0] ?? {total: [], today: []};

	return {
		totalOrders: orders.total[0]?.value ?? 0,
		todayOrders: orders.today[0]?.value ?? 0,
		products,
		clients: counters[ROLES.CLIENT],
		deliveries: counters[ROLES.DELIVERY],
		commerces: counters[ROLES.COMMERCE],
	};
};
