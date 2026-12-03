import {body} from 'express-validator';
import {CLIENT_MESSAGES} from '../constants/messages.js';

export const favoriteValidator = [
	body('commerceId')
		.trim()
		.notEmpty()
		.withMessage(CLIENT_MESSAGES.COMMERCE_NOT_FOUND)
		.bail()
		.isMongoId()
		.withMessage(CLIENT_MESSAGES.COMMERCE_NOT_FOUND),
];
