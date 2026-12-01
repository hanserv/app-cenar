import {body} from 'express-validator';

const NAME_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 300;

export const addressValidator = [
	body('name')
		.trim()
		.notEmpty()
		.withMessage('The address name is required.')
		.bail()
		.isLength({max: NAME_MAX_LENGTH})
		.withMessage(
			`The address name cannot exceed ${NAME_MAX_LENGTH} characters.`,
		),
	body('description')
		.trim()
		.notEmpty()
		.withMessage('The description is required.')
		.bail()
		.isLength({max: DESCRIPTION_MAX_LENGTH})
		.withMessage(
			`The description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters.`,
		),
];
