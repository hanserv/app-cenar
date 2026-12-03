import {body} from 'express-validator';
import {phoneRules} from './registration-validator.js';

const NAME_MAX_LENGTH = 50;

const nameRules = (field, label) =>
	body(field)
		.trim()
		.notEmpty()
		.withMessage(`The ${label} is required.`)
		.bail()
		.isLength({max: NAME_MAX_LENGTH})
		.withMessage(`The ${label} cannot exceed ${NAME_MAX_LENGTH} characters.`);

export const personalProfileValidator = [
	nameRules('firstName', 'first name'),
	nameRules('lastName', 'last name'),
	phoneRules(),
];
