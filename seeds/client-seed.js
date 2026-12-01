import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {hashPassword} from '../utils/password-helper.js';

const CLIENT_EMAIL = 'client@gmail.com';
const CLIENT_PASSWORD = 'Password123!';

export const seedDefaultClient = async () => {
	const exists = await appContext.Users.exists({email: CLIENT_EMAIL});

	if (exists) return;

	await appContext.Users.create({
		role: ROLES.CLIENT,
		firstName: 'Default',
		lastName: 'Client',
		phone: '8498290000',
		email: CLIENT_EMAIL,
		userName: 'client',
		passwordHash: await hashPassword(CLIENT_PASSWORD),
		isActive: true,
	});
};
