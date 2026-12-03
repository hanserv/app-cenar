import express from 'express';
import {
	getProfile,
	postProfile,
} from '../../controllers/commerce/CommerceProfileController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {loadCommerce} from '../../middlewares/commerce-middleware.js';
import {createImageUpload} from '../../middlewares/upload-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {commerceProfileValidator} from '../../validators/commerce-profile-validator.js';
import {findCommerceTypeName} from '../../services/CommerceService.js';
import {UPLOAD_FOLDERS} from '../../constants/upload.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.COMMERCE), loadCommerce);

const profileViewData = async (req) => {
	const commerceTypeName = await findCommerceTypeName(
		req.commerce.commerceTypeId,
	);

	return {
		pageTitle: 'My profile',
		commerce: {
			...req.commerce,
			openingTime: req.body.openingTime,
			closingTime: req.body.closingTime,
		},
		user: {
			...req.user,
			phone: req.body.phone,
			email: req.body.email,
		},
		commerceTypeName,
	};
};

router.get('/', getProfile);
router.post(
	'/',
	createImageUpload({folder: UPLOAD_FOLDERS.LOGOS}),
	commerceProfileValidator,
	validate('commerce/profile/index', profileViewData),
	postProfile,
);

export default router;
