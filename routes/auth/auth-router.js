import express from 'express';
import {
	getLogin,
	postLogin,
	postLogout,
	getActivate,
} from '../../controllers/auth/AuthController.js';
import {
	getRegister,
	postRegister,
	getRegisterCommerce,
	postRegisterCommerce,
} from '../../controllers/auth/RegistrationController.js';
import {
	getForgotPassword,
	postForgotPassword,
	getResetPassword,
	postResetPassword,
} from '../../controllers/auth/PasswordResetController.js';
import {loginValidator} from '../../validators/auth-validator.js';
import {
	userRegistrationValidator,
	commerceRegistrationValidator,
} from '../../validators/registration-validator.js';
import {
	forgotPasswordValidator,
	resetPasswordValidator,
} from '../../validators/password-reset-validator.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {redirectIfAuthenticated} from '../../middlewares/auth-middleware.js';
import {requireCommerceTypes} from '../../middlewares/commerce-type-middleware.js';
import {createImageUpload} from '../../middlewares/upload-middleware.js';
import {UPLOAD_FOLDERS} from '../../constants/upload.js';
import {REGISTRATION_ROLES} from '../../constants/roles.js';
import {findAllCommerceTypes} from '../../services/CommerceTypeService.js';

const router = express.Router();

const loginViewData = () => ({
	pageTitle: 'Log in',
	hideNavbar: true,
});

const registerViewData = () => ({
	pageTitle: 'Register as client or delivery',
	hideNavbar: true,
	roles: REGISTRATION_ROLES,
});

const registerCommerceViewData = async () => ({
	pageTitle: 'Register your commerce',
	hideNavbar: true,
	commerceTypes: await findAllCommerceTypes(),
	hasCommerceTypes: true,
});

const forgotPasswordViewData = () => ({
	pageTitle: 'Forgot your password',
	hideNavbar: true,
});

const resetPasswordViewData = (req) => ({
	pageTitle: 'Reset password',
	hideNavbar: true,
	token: req.body.token,
});

router.get('/login', redirectIfAuthenticated, getLogin);
router.post(
	'/login',
	redirectIfAuthenticated,
	loginValidator,
	validate('auth/login', loginViewData),
	postLogin,
);

router.post('/logout', postLogout);

router.get('/register', redirectIfAuthenticated, getRegister);
router.post(
	'/register',
	redirectIfAuthenticated,
	createImageUpload({folder: UPLOAD_FOLDERS.PROFILES}),
	userRegistrationValidator,
	validate('auth/register', registerViewData),
	postRegister,
);

router.get('/register-commerce', redirectIfAuthenticated, getRegisterCommerce);
router.post(
	'/register-commerce',
	redirectIfAuthenticated,
	requireCommerceTypes,
	createImageUpload({folder: UPLOAD_FOLDERS.LOGOS}),
	commerceRegistrationValidator,
	validate('auth/register-commerce', registerCommerceViewData),
	postRegisterCommerce,
);

router.get('/activate/:token', getActivate);

router.get('/forgot-password', redirectIfAuthenticated, getForgotPassword);
router.post(
	'/forgot-password',
	redirectIfAuthenticated,
	forgotPasswordValidator,
	validate('auth/forgot-password', forgotPasswordViewData),
	postForgotPassword,
);

router.get('/reset-password/:token', redirectIfAuthenticated, getResetPassword);
router.post(
	'/reset-password',
	redirectIfAuthenticated,
	resetPasswordValidator,
	validate('auth/reset-password', resetPasswordViewData),
	postResetPassword,
);

export default router;
