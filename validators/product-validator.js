import {body} from 'express-validator';
import {COMMERCE_MESSAGES} from '../constants/messages.js';
import {
	categoryBelongsToCommerce,
	commerceHasCategories,
} from '../services/CategoryService.js';

const NAME_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 300;
const PRICE_MAX = 1000000;
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

const nameRules = () =>
	body('name')
		.trim()
		.notEmpty()
		.withMessage('The name is required.')
		.bail()
		.isLength({max: NAME_MAX_LENGTH})
		.withMessage(`The name cannot exceed ${NAME_MAX_LENGTH} characters.`);

const descriptionRules = () =>
	body('description')
		.trim()
		.notEmpty()
		.withMessage('The description is required.')
		.bail()
		.isLength({max: DESCRIPTION_MAX_LENGTH})
		.withMessage(
			`The description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters.`,
		);

const priceRules = () =>
	body('price')
		.trim()
		.notEmpty()
		.withMessage('The price is required.')
		.bail()
		.isFloat({gt: 0, max: PRICE_MAX})
		.withMessage(
			`The price must be a number greater than 0 and at most ${PRICE_MAX}.`,
		)
		.bail()
		.matches(PRICE_PATTERN)
		.withMessage('The price must have at most 2 decimals.');

const categoryRules = () =>
	body('categoryId')
		.custom(async (categoryId, {req}) => {
			if (!(await commerceHasCategories(req.commerce._id))) {
				throw new Error(COMMERCE_MESSAGES.NO_CATEGORIES);
			}

			return true;
		})
		.bail()
		.trim()
		.notEmpty()
		.withMessage('The category is required.')
		.bail()
		.custom(async (categoryId, {req}) => {
			if (!(await categoryBelongsToCommerce(categoryId, req.commerce._id))) {
				throw new Error('The selected category is not valid.');
			}

			return true;
		});

const createImageRules = () =>
	body('image').custom(async (value, {req}) => {
		if (req.uploadErrors?.length) return true;

		if (!(await commerceHasCategories(req.commerce._id))) return true;

		if (!req.file) {
			throw new Error('The product photo is required.');
		}

		return true;
	});

export const productCreateValidator = [
	nameRules(),
	descriptionRules(),
	priceRules(),
	categoryRules(),
	createImageRules(),
];

export const productEditValidator = [
	nameRules(),
	descriptionRules(),
	priceRules(),
	categoryRules(),
];
