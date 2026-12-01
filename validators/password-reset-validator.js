import {body} from 'express-validator';
import {
	passwordRules,
	passwordConfirmationRules,
} from './registration-validator.js';

export const forgotPasswordValidator = [
	body('identifier')
		.trim()
		.notEmpty()
		.withMessage('The email or username is required.'),
];

export const resetPasswordValidator = [
	body('token')
		.trim()
		.notEmpty()
		.withMessage('The reset link is not valid or has expired.'),
	passwordRules(),
	passwordConfirmationRules(),
];
