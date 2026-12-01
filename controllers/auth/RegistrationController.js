import {
	registerUser,
	registerCommerce,
} from '../../services/RegistrationService.js';
import {findAllCommerceTypes} from '../../services/CommerceTypeService.js';
import {discardUploadedFiles} from '../../services/FileService.js';
import {AUTH_MESSAGES} from '../../constants/messages.js';
import {REGISTRATION_ROLES} from '../../constants/roles.js';

const LOGIN_PATH = '/auth/login';

const duplicateMessage = (field) => {
	if (field === 'email') return AUTH_MESSAGES.EMAIL_TAKEN;
	if (field === 'userName') return AUTH_MESSAGES.USERNAME_TAKEN;

	return AUTH_MESSAGES.EMAIL_TAKEN;
};

export const getRegister = (req, res) => {
	res.render('auth/register', {
		pageTitle: 'Register as client or delivery',
		hideNavbar: true,
		roles: REGISTRATION_ROLES,
	});
};

export const postRegister = async (req, res, next) => {
	try {
		const {firstName, lastName, phone, email, userName, role, password} =
			req.body;

		const {duplicateField, mailFailed} = await registerUser({
			firstName,
			lastName,
			phone,
			email,
			userName,
			role,
			password,
			photoFileName: req.file?.filename,
		});

		if (duplicateField) {
			await discardUploadedFiles(req);

			return res.status(422).render('auth/register', {
				pageTitle: 'Register as client or delivery',
				hideNavbar: true,
				roles: REGISTRATION_ROLES,
				errors: [duplicateMessage(duplicateField)],
				formData: req.body,
			});
		}

		if (mailFailed) {
			req.flash('error', AUTH_MESSAGES.REGISTERED_MAIL_FAILED);
		} else {
			req.flash('success', AUTH_MESSAGES.REGISTERED);
		}

		res.redirect(LOGIN_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};

export const getRegisterCommerce = async (req, res, next) => {
	try {
		const commerceTypes = await findAllCommerceTypes();

		res.render('auth/register-commerce', {
			pageTitle: 'Register your commerce',
			hideNavbar: true,
			commerceTypes,
			hasCommerceTypes: commerceTypes.length > 0,
			noCommerceTypesMessage: AUTH_MESSAGES.NO_COMMERCE_TYPES,
		});
	} catch (error) {
		next(error);
	}
};

export const postRegisterCommerce = async (req, res, next) => {
	try {
		const {
			name,
			phone,
			email,
			openingTime,
			closingTime,
			commerceTypeId,
			password,
		} = req.body;

		const {duplicateField, mailFailed} = await registerCommerce({
			name,
			phone,
			email,
			openingTime,
			closingTime,
			commerceTypeId,
			password,
			logoFileName: req.file?.filename,
		});

		if (duplicateField) {
			await discardUploadedFiles(req);

			return res.status(422).render('auth/register-commerce', {
				pageTitle: 'Register your commerce',
				hideNavbar: true,
				commerceTypes: await findAllCommerceTypes(),
				hasCommerceTypes: true,
				errors: [duplicateMessage(duplicateField)],
				formData: req.body,
			});
		}

		if (mailFailed) {
			req.flash('error', AUTH_MESSAGES.REGISTERED_MAIL_FAILED);
		} else {
			req.flash('success', AUTH_MESSAGES.REGISTERED);
		}

		res.redirect(LOGIN_PATH);
	} catch (error) {
		await discardUploadedFiles(req);
		next(error);
	}
};
