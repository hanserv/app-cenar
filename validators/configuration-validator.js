import {body} from 'express-validator';

export const configurationValidator = [
	body('itbis')
		.trim()
		.notEmpty()
		.withMessage('The ITBIS is required.')
		.bail()
		.isFloat({min: 0, max: 100})
		.withMessage('The ITBIS must be a number between 0 and 100.'),
];
