import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {hashPassword} from '../utils/password-helper.js';

const DELIVERY_EMAIL = 'delivery@gmail.com';
const DELIVERY_PASSWORD = 'Password123!';

export const seedDefaultDelivery = async () => {
	const exists = await appContext.Users.exists({email: DELIVERY_EMAIL});

	if (exists) return;

	await appContext.Users.create({
		role: ROLES.DELIVERY,
		firstName: 'Default',
		lastName: 'Delivery',
		phone: '8298490000',
		email: DELIVERY_EMAIL,
		userName: 'delivery',
		passwordHash: await hashPassword(DELIVERY_PASSWORD),
		isActive: true,
	});
};
