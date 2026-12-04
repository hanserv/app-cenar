import {updatePersonalProfile} from '../../services/UserService.js';
import {discardUploadedFiles} from '../../services/FileService.js';
import {CLIENT_MESSAGES} from '../../constants/messages.js';

const PROFILE_PATH = '/delivery/profile';

export const getProfile = (req, res) => {
	res.render('delivery/profile/index', {
		pageTitle: 'My profile',
		user: req.user,
	});
};

export const postProfile = async (req, res, next) => {
	try {
		const user = await updatePersonalProfile(
			req.user._id,
			{
				firstName: req.body.firstName,
				lastName: req.body.lastName,
				phone: req.body.phone,
			},
			req.file?.filename,
		);

		if (!user) {
			await discardUploadedFiles(req);
			return next(new Error('The profile could not be updated.'));
		}

		req.flash('success', CLIENT_MESSAGES.PROFILE_UPDATED);
		res.redirect(PROFILE_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};
