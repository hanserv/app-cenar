import {body} from 'express-validator';
import {AUTH_MESSAGES} from '../constants/messages.js';
import {emailExists} from '../services/UserService.js';
import {phoneRules, TIME_PATTERN} from './registration-validator.js';

const timeRules = (field, label) =>
	body(field)
		.trim()
		.notEmpty()
		.withMessage(`The ${label} time is required.`)
		.bail()
		.matches(TIME_PATTERN)
		.withMessage(`The ${label} time must be a valid time in HH:mm format.`);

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
			if (await emailExists(email, req.user._id.toString())) {
				throw new Error(AUTH_MESSAGES.EMAIL_TAKEN);
			}

			return true;
		});

export const commerceProfileValidator = [
	timeRules('openingTime', 'opening'),
	timeRules('closingTime', 'closing'),
	phoneRules(),
	emailRules(),
];
