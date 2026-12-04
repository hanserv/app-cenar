import {body} from 'express-validator';
import {CLIENT_MESSAGES} from '../constants/messages.js';

export const cartValidator = [
	body('productId')
		.trim()
		.notEmpty()
		.withMessage(CLIENT_MESSAGES.PRODUCT_NOT_AVAILABLE)
		.bail()
		.isMongoId()
		.withMessage(CLIENT_MESSAGES.PRODUCT_NOT_AVAILABLE),
];
