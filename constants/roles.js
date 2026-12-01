export const ROLES = Object.freeze({
	ADMIN: 'Admin',
	CLIENT: 'Client',
	DELIVERY: 'Delivery',
	COMMERCE: 'Commerce',
});

export const ROLE_VALUES = Object.values(ROLES);

export const REGISTRATION_ROLES = Object.freeze([ROLES.CLIENT, ROLES.DELIVERY]);

export const ROLE_HOME_PATHS = Object.freeze({
	[ROLES.ADMIN]: '/admin/home',
	[ROLES.CLIENT]: '/client/home',
	[ROLES.DELIVERY]: '/delivery/home',
	[ROLES.COMMERCE]: '/commerce/home',
});
