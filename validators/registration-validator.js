import {body} from 'express-validator';
import {REGISTRATION_ROLES} from '../constants/roles.js';
import {AUTH_MESSAGES} from '../constants/messages.js';
import {emailExists, userNameExists} from '../services/UserService.js';
import {commerceTypeExists} from '../services/CommerceTypeService.js';

const NAME_MAX_LENGTH = 50;
const COMMERCE_NAME_MAX_LENGTH = 100;
const PHONE_PATTERN = /^[\d\s+\-()]{7,20}$/;
const USER_NAME_PATTERN = /^[A-Za-z\d._]{3,30}$/;
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const PASSWORD_MIN_LENGTH = 8;

export const phoneRules = () =>
	body('phone')
		.trim()
		.notEmpty()
		.withMessage('The phone is required.')
		.bail()
		.matches(PHONE_PATTERN)
		.withMessage(
			'The phone must have 7 to 20 characters and can only contain digits, spaces, +, - and parentheses.',
		);

const emailRules = () =>
	body('email')
		.trim()
		.notEmpty()
		.withMessage('The email is required.')
		.bail()
		.isEmail()
		.withMessage('The email is not valid.')
		.bail()
		.custom(async (email) => {
			if (await emailExists(email)) {
				throw new Error(AUTH_MESSAGES.EMAIL_TAKEN);
			}

			return true;
		});

export const passwordRules = () =>
	body('password')
		.notEmpty()
		.withMessage('The password is required.')
		.bail()
		.isLength({min: PASSWORD_MIN_LENGTH})
		.withMessage(
			`The password must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
		);

export const passwordConfirmationRules = () =>
	body('confirmPassword')
		.notEmpty()
		.withMessage('The password confirmation is required.')
		.bail()
		.custom((confirmPassword, {req}) => confirmPassword === req.body.password)
		.withMessage('The passwords do not match.');

export const userRegistrationValidator = [
	body('firstName')
		.trim()
		.notEmpty()
		.withMessage('The first name is required.')
		.bail()
		.isLength({max: NAME_MAX_LENGTH})
		.withMessage(`The first name cannot exceed ${NAME_MAX_LENGTH} characters.`),
	body('lastName')
		.trim()
		.notEmpty()
		.withMessage('The last name is required.')
		.bail()
		.isLength({max: NAME_MAX_LENGTH})
		.withMessage(`The last name cannot exceed ${NAME_MAX_LENGTH} characters.`),
	phoneRules(),
	emailRules(),
	body('image').custom((value, {req}) => {
		if (!req.file) throw new Error('The profile photo is required.');

		return true;
	}),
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
		.custom(async (userName) => {
			if (await userNameExists(userName)) {
				throw new Error(AUTH_MESSAGES.USERNAME_TAKEN);
			}

			return true;
		}),
	body('role')
		.trim()
		.notEmpty()
		.withMessage('The role is required.')
		.bail()
		.isIn(REGISTRATION_ROLES)
		.withMessage('The selected role is not valid.'),
	passwordRules(),
	passwordConfirmationRules(),
];

export const commerceRegistrationValidator = [
	body('name')
		.trim()
		.notEmpty()
		.withMessage('The commerce name is required.')
		.bail()
		.isLength({max: COMMERCE_NAME_MAX_LENGTH})
		.withMessage(
			`The commerce name cannot exceed ${COMMERCE_NAME_MAX_LENGTH} characters.`,
		),
	phoneRules(),
	emailRules(),
	body('image').custom((value, {req}) => {
		if (!req.file) throw new Error('The logo is required.');

		return true;
	}),
	body('openingTime')
		.trim()
		.notEmpty()
		.withMessage('The opening time is required.')
		.bail()
		.matches(TIME_PATTERN)
		.withMessage('The opening time must be a valid time in HH:mm format.'),
	body('closingTime')
		.trim()
		.notEmpty()
		.withMessage('The closing time is required.')
		.bail()
		.matches(TIME_PATTERN)
		.withMessage('The closing time must be a valid time in HH:mm format.'),
	body('commerceTypeId')
		.trim()
		.notEmpty()
		.withMessage('The commerce type is required.')
		.bail()
		.custom(async (commerceTypeId) => {
			if (!(await commerceTypeExists(commerceTypeId))) {
				throw new Error('The selected commerce type does not exist.');
			}

			return true;
		}),
	passwordRules(),
	passwordConfirmationRules(),
];
