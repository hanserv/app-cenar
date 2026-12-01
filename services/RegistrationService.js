import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {UPLOAD_FOLDERS} from '../constants/upload.js';
import {hashPassword} from '../utils/password-helper.js';
import {generateToken} from '../utils/token-helper.js';
import {buildAppUrl} from '../utils/url-helper.js';
import {deleteFile} from './FileService.js';
import {sendTemplateMail} from './MailService.js';

const getDuplicateField = (error) => {
	if (error?.code !== 11000) return null;

	const keyPattern = error.keyPattern ?? {};

	if ('email' in keyPattern) return 'email';
	if ('userName' in keyPattern) return 'userName';

	return null;
};

const sendActivationEmail = async ({to, name, token}) => {
	const activationUrl = buildAppUrl(`/auth/activate/${token}`);

	try {
		await sendTemplateMail({
			to,
			subject: 'Activate your AppCenar account',
			template: 'activation',
			data: {name, activationUrl},
			text: `Hello ${name}.\n\nYour AppCenar account was created. Open this link to activate it:\n${activationUrl}\n\nIf you did not create this account, ignore this message.\n\nAppCenar`,
		});

		return {mailFailed: false};
	} catch (error) {
		console.error(
			`The activation email for ${to} could not be sent:`,
			error.message,
		);

		return {mailFailed: true};
	}
};

const createInactiveUser = async (data) => {
	try {
		const user = await appContext.Users.create(data);

		return {user};
	} catch (error) {
		const duplicateField = getDuplicateField(error);

		if (duplicateField) return {duplicateField};

		throw error;
	}
};

export const registerUser = async ({
	firstName,
	lastName,
	phone,
	email,
	userName,
	role,
	password,
	photoFileName,
}) => {
	const activationToken = generateToken();

	const {user, duplicateField} = await createInactiveUser({
		role,
		firstName: firstName.trim(),
		lastName: lastName.trim(),
		phone: phone.trim(),
		email,
		userName,
		passwordHash: await hashPassword(password),
		photoFileName,
		isActive: false,
		isAvailable: role === ROLES.DELIVERY,
		activationToken,
	});

	if (duplicateField) return {duplicateField};

	const {mailFailed} = await sendActivationEmail({
		to: user.email,
		name: user.firstName,
		token: activationToken,
	});

	return {user, duplicateField: null, mailFailed};
};

export const registerCommerce = async ({
	name,
	phone,
	email,
	openingTime,
	closingTime,
	commerceTypeId,
	password,
	logoFileName,
}) => {
	const activationToken = generateToken();
	const commerceName = name.trim();

	const {user, duplicateField} = await createInactiveUser({
		role: ROLES.COMMERCE,
		phone: phone.trim(),
		email,
		passwordHash: await hashPassword(password),
		isActive: false,
		activationToken,
	});

	if (duplicateField) return {duplicateField};

	try {
		await appContext.Commerces.create({
			userId: user._id,
			name: commerceName,
			logoFileName,
			openingTime: openingTime.trim(),
			closingTime: closingTime.trim(),
			commerceTypeId,
		});
	} catch (error) {
		await appContext.Users.deleteOne({_id: user._id});
		await deleteFile(UPLOAD_FOLDERS.LOGOS, logoFileName);

		throw error;
	}

	const {mailFailed} = await sendActivationEmail({
		to: user.email,
		name: commerceName,
		token: activationToken,
	});

	return {user, duplicateField: null, mailFailed};
};
