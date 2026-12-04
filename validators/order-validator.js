import {body} from 'express-validator';
import {CLIENT_MESSAGES} from '../constants/messages.js';

export const orderValidator = [
	body('addressId')
		.trim()
		.notEmpty()
		.withMessage(CLIENT_MESSAGES.SELECT_VALID_ADDRESS)
		.bail()
		.isMongoId()
		.withMessage(CLIENT_MESSAGES.SELECT_VALID_ADDRESS),
];
