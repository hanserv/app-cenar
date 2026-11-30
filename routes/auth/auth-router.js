import express from 'express';
import {
	getLogin,
	postLogin,
	postLogout,
} from '../../controllers/auth/AuthController.js';
import {loginValidator} from '../../validators/auth-validator.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {redirectIfAuthenticated} from '../../middlewares/auth-middleware.js';

const router = express.Router();

const loginViewData = () => ({
	pageTitle: 'Log in',
	hideNavbar: true,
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

export default router;
