import {
	findCommerceTypeName,
	updateCommerceProfile,
} from '../../services/CommerceService.js';
import {discardUploadedFiles} from '../../services/FileService.js';
import {COMMERCE_MESSAGES} from '../../constants/messages.js';

const PROFILE_PATH = '/commerce/profile';

export const getProfile = async (req, res, next) => {
	try {
		const commerceTypeName = await findCommerceTypeName(
			req.commerce.commerceTypeId,
		);

		res.render('commerce/profile/index', {
			pageTitle: 'My profile',
			commerce: req.commerce,
			user: req.user,
			commerceTypeName,
		});
	} catch (error) {
		next(error);
	}
};

export const postProfile = async (req, res, next) => {
	try {
		const profile = await updateCommerceProfile(
			req.user._id,
			req.commerce._id,
			{
				openingTime: req.body.openingTime,
				closingTime: req.body.closingTime,
				phone: req.body.phone,
				email: req.body.email,
				logoFileName: req.file?.filename,
			},
		);

		if (!profile) {
			await discardUploadedFiles(req);
			return next(new Error('The commerce profile could not be updated.'));
		}

		req.flash('success', COMMERCE_MESSAGES.PROFILE_UPDATED);
		res.redirect(PROFILE_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};
