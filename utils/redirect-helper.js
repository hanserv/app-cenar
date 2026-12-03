const FAVORITES_PATH = '/client/favorites/index';

export const safeClientReturnTo = (returnTo) => {
	if (
		typeof returnTo === 'string' &&
		returnTo.startsWith('/client/') &&
		!returnTo.startsWith('//')
	) {
		return returnTo;
	}

	return FAVORITES_PATH;
};
