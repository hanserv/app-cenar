import {getItbis, updateItbis} from '../../services/ConfigurationService.js';
import {ADMIN_MESSAGES} from '../../constants/messages.js';

const INDEX_PATH = '/admin/configuration/index';

export const getIndex = async (req, res, next) => {
	try {
		const itbis = await getItbis();

		res.render('admin/configuration/index', {
			pageTitle: 'Configuration',
			itbis,
		});
	} catch (error) {
		next(error);
	}
};

export const getEdit = async (req, res, next) => {
	try {
		const itbis = await getItbis();

		res.render('admin/configuration/edit', {
			pageTitle: 'Edit configuration',
			itbis,
		});
	} catch (error) {
		next(error);
	}
};

export const postEdit = async (req, res, next) => {
	try {
		await updateItbis(req.body.itbis);

		req.flash('success', ADMIN_MESSAGES.CONFIGURATION_UPDATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};
