import {findAllCommerceTypes} from '../../services/CommerceTypeService.js';

export const getHome = async (req, res, next) => {
	try {
		const commerceTypes = await findAllCommerceTypes();

		res.render('client/home/index', {
			pageTitle: 'Home',
			commerceTypes,
			hasCommerceTypes: commerceTypes.length > 0,
		});
	} catch (error) {
		next(error);
	}
};
