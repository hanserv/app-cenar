export const AUTH_MESSAGES = Object.freeze({
	INVALID_CREDENTIALS: 'The email, username or password is not correct.',
	INACTIVE_ACCOUNT:
		'Your account is inactive. Check your email to activate it or contact an administrator.',
	ACCESS_DENIED: 'You do not have access to that page.',
	REGISTERED: 'Your account was created. Check your email to activate it.',
	REGISTERED_MAIL_FAILED:
		'Your account was created but the activation email could not be sent. Contact an administrator.',
	ACTIVATED: 'Your account was activated. You can log in now.',
	ACTIVATION_INVALID: 'The activation link is not valid or was already used.',
	RESET_REQUESTED:
		'If the account exists, an email with instructions was sent.',
	RESET_INVALID: 'The reset link is not valid or has expired.',
	PASSWORD_CHANGED: 'Your password was changed. You can log in now.',
	EMAIL_TAKEN: 'A user with this email already exists.',
	USERNAME_TAKEN: 'A user with this username already exists.',
	NO_COMMERCE_TYPES:
		'There are no commerce types available yet. An administrator must create them first.',
});

export const ADDRESS_MESSAGES = Object.freeze({
	CREATED: 'The address was created successfully.',
	UPDATED: 'The address was updated successfully.',
	DELETED: 'The address was deleted successfully.',
	NOT_FOUND: 'The address was not found.',
});

export const COMMERCE_MESSAGES = Object.freeze({
	PROFILE_UPDATED: 'The commerce profile was updated successfully.',
	CATEGORY_CREATED: 'The category was created successfully.',
	CATEGORY_UPDATED: 'The category was updated successfully.',
	CATEGORY_DELETED: 'The category was deleted successfully.',
	CATEGORY_NOT_FOUND: 'The category was not found.',
	CATEGORY_HAS_PRODUCTS: (productCount) =>
		`The category cannot be deleted because it has ${productCount} products. Move or delete them first.`,
	PRODUCT_CREATED: 'The product was created successfully.',
	PRODUCT_UPDATED: 'The product was updated successfully.',
	PRODUCT_DELETED: 'The product was deleted successfully.',
	PRODUCT_NOT_FOUND: 'The product was not found.',
	NO_CATEGORIES: 'You must create a category before creating products.',
	ORDER_NOT_FOUND: 'The order was not found.',
	ORDER_CANNOT_BE_ASSIGNED: 'The order cannot be assigned.',
	NO_DELIVERY_AVAILABLE:
		'There is no delivery available right now. Try again later.',
	DELIVERY_ASSIGNED: 'A delivery was assigned to the order.',
});

export const DELIVERY_MESSAGES = Object.freeze({
	ORDER_NOT_FOUND: 'The order was not found.',
	ORDER_CANNOT_BE_COMPLETED: 'The order cannot be completed.',
	ORDER_COMPLETED: 'The order was completed.',
});

export const CLIENT_MESSAGES = Object.freeze({
	COMMERCE_TYPE_NOT_FOUND: 'The commerce type was not found.',
	COMMERCE_NOT_FOUND: 'The commerce was not found.',
	FAVORITE_ADDED: 'The commerce was added to your favorites.',
	FAVORITE_REMOVED: 'The commerce was removed from your favorites.',
	PROFILE_UPDATED: 'The profile was updated successfully.',
	PRODUCT_NOT_AVAILABLE: 'The product is not available.',
	PRODUCT_ALREADY_IN_ORDER: 'The product is already in your order.',
	ORDER_EMPTY: 'Your order is empty.',
	SELECT_VALID_ADDRESS: 'Select a valid address to continue.',
	ORDER_PLACED: 'Your order was placed successfully.',
	ORDER_NOT_FOUND: 'The order was not found.',
});

export const ADMIN_MESSAGES = Object.freeze({
	USER_ACTIVATED: 'The user was activated successfully.',
	USER_INACTIVATED: 'The user was inactivated successfully.',
	USER_NOT_FOUND: 'The user was not found.',
	ADMINISTRATOR_CREATED: 'The administrator was created successfully.',
	ADMINISTRATOR_UPDATED: 'The administrator was updated successfully.',
	ADMINISTRATOR_PROTECTED:
		'You cannot edit or inactivate your own user or the default administrator.',
	ADMINISTRATOR_NOT_FOUND: 'The administrator was not found.',
	CONFIGURATION_UPDATED: 'The configuration was updated successfully.',
	COMMERCE_TYPE_CREATED: 'The commerce type was created successfully.',
	COMMERCE_TYPE_UPDATED: 'The commerce type was updated successfully.',
	COMMERCE_TYPE_DELETED:
		'The commerce type and its commerces were deleted successfully.',
	COMMERCE_TYPE_NOT_FOUND: 'The commerce type was not found.',
});
