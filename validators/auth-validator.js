import {body} from 'express-validator';

export const loginValidator = [
	body('identifier')
		.trim()
		.notEmpty()
		.withMessage('The email or username is required.'),
	body('password').notEmpty().withMessage('The password is required.'),
];
