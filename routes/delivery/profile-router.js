import express from 'express';
import {
	getProfile,
	postProfile,
} from '../../controllers/delivery/ProfileController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {createImageUpload} from '../../middlewares/upload-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {personalProfileValidator} from '../../validators/personal-profile-validator.js';
import {UPLOAD_FOLDERS} from '../../constants/upload.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.DELIVERY));

const profileViewData = (req) => ({
	pageTitle: 'My profile',
	user: {
		...req.user,
		firstName: req.body.firstName,
		lastName: req.body.lastName,
		phone: req.body.phone,
	},
});

router.get('/', getProfile);
router.post(
	'/',
	createImageUpload({folder: UPLOAD_FOLDERS.PROFILES}),
	personalProfileValidator,
	validate('delivery/profile/index', profileViewData),
	postProfile,
);

export default router;
