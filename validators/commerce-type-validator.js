import {body} from 'express-validator';

const NAME_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 300;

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

const createIconRules = () =>
	body('image').custom((value, {req}) => {
		if (req.uploadErrors?.length) return true;

		if (!req.file) {
			throw new Error('The icon is required.');
		}

		return true;
	});

export const commerceTypeCreateValidator = [
	nameRules(),
	descriptionRules(),
	createIconRules(),
];

export const commerceTypeEditValidator = [nameRules(), descriptionRules()];
