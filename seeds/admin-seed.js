import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {defaultAdmin} from '../config/environment.js';
import {hashPassword} from '../utils/password-helper.js';

export const seedDefaultAdmin = async () => {
	const exists = await appContext.Users.exists({
		isDefaultAdmin: true,
	});

	if (exists) return;

	await appContext.Users.create({
		role: ROLES.ADMIN,
		firstName: 'Default',
		lastName: 'Admin',
		idCard: '00000000000',
		email: defaultAdmin.email,
		userName: defaultAdmin.userName,
		passwordHash: await hashPassword(defaultAdmin.password),
		isActive: true,
		isDefaultAdmin: true,
	});
};
