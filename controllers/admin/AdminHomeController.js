import {getDashboardIndicators} from '../../services/DashboardService.js';

export const getHome = async (req, res, next) => {
	try {
		const indicators = await getDashboardIndicators();

		res.render('admin/home', {pageTitle: 'Admin home', indicators});
	} catch (error) {
		next(error);
	}
};
