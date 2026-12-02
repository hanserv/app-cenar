import {body} from 'express-validator';
import {AUTH_MESSAGES} from '../constants/messages.js';
import {emailExists, userNameExists} from '../services/UserService.js';

const NAME_MAX_LENGTH = 50;
const ID_CARD_PATTERN = /^\d{11}$/;
const USER_NAME_PATTERN = /^[A-Za-z\d._]{3,30}$/;
const PASSWORD_MIN_LENGTH = 8;

const firstNameRules = () =>
	body('firstName')
		.trim()
		.notEmpty()
		.withMessage('The first name is required.')
		.bail()
		.isLength({max: NAME_MAX_LENGTH})
		.withMessage(`The first name cannot exceed ${NAME_MAX_LENGTH} characters.`);

const lastNameRules = () =>
	body('lastName')
		.trim()
		.notEmpty()
		.withMessage('The last name is required.')
		.bail()
		.isLength({max: NAME_MAX_LENGTH})
		.withMessage(`The last name cannot exceed ${NAME_MAX_LENGTH} characters.`);

const idCardRules = () =>
	body('idCard')
		.trim()
		.notEmpty()
		.withMessage('The id card is required.')
		.bail()
		.customSanitizer((value) => value.replace(/-/g, ''))
		.matches(ID_CARD_PATTERN)
		.withMessage('The id card must have 11 digits.');

const emailRules = () =>
	body('email')
		.trim()
		.notEmpty()
		.withMessage('The email is required.')
		.bail()
		.isEmail()
		.withMessage('The email is not valid.')
		.bail()
		.custom(async (email, {req}) => {
			if (await emailExists(email, req.body.id)) {
				throw new Error(AUTH_MESSAGES.EMAIL_TAKEN);
			}

			return true;
		});

const userNameRules = () =>
	body('userName')
		.trim()
		.notEmpty()
		.withMessage('The username is required.')
		.bail()
		.matches(USER_NAME_PATTERN)
		.withMessage(
			'The username must have 3 to 30 characters and can only contain letters, numbers, dots and underscores.',
		)
		.bail()
		.custom(async (userName, {req}) => {
			if (await userNameExists(userName, req.body.id)) {
				throw new Error(AUTH_MESSAGES.USERNAME_TAKEN);
			}

			return true;
		});

const createPasswordRules = () => [
	body('password')
		.notEmpty()
		.withMessage('The password is required.')
		.bail()
		.isLength({min: PASSWORD_MIN_LENGTH})
		.withMessage(
			`The password must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
		),
	body('confirmPassword')
		.notEmpty()
		.withMessage('The password confirmation is required.')
		.bail()
		.custom((confirmPassword, {req}) => confirmPassword === req.body.password)
		.withMessage('The passwords do not match.'),
];

const editPasswordRules = () => [
	body('password').custom((password) => {
		if (!password) return true;

		if (password.length < PASSWORD_MIN_LENGTH) {
			throw new Error(
				`The password must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
			);
		}

		return true;
	}),
	body('confirmPassword').custom((confirmPassword, {req}) => {
		if (!req.body.password) return true;

		if (confirmPassword !== req.body.password) {
			throw new Error('The passwords do not match.');
		}

		return true;
	}),
];

export const administratorCreateValidator = [
	firstNameRules(),
	lastNameRules(),
	idCardRules(),
	emailRules(),
	userNameRules(),
	...createPasswordRules(),
];

export const administratorEditValidator = [
	firstNameRules(),
	lastNameRules(),
	idCardRules(),
	emailRules(),
	userNameRules(),
	...editPasswordRules(),
];
