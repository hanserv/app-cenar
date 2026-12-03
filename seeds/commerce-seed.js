import appContext from '../context/AppContext.js';
import {ROLES} from '../constants/roles.js';
import {hashPassword} from '../utils/password-helper.js';

const COMMERCE_EMAIL = 'commerce@gmail.com';
const COMMERCE_PASSWORD = 'Password123!';
const COMMERCE_TYPE_NAME = 'Demo restaurants';
const COMMERCE_NAME = 'Demo Kitchen';

const ensureCommerceType = async () => {
	const existing = await appContext.CommerceTypes.findOne({
		name: COMMERCE_TYPE_NAME,
	});

	if (existing) return existing;

	return appContext.CommerceTypes.create({
		name: COMMERCE_TYPE_NAME,
		description: 'Restaurants used for the demo data.',
	});
};

const ensureUser = async () => {
	const existing = await appContext.Users.findOne({email: COMMERCE_EMAIL});

	if (existing) return existing;

	return appContext.Users.create({
		role: ROLES.COMMERCE,
		firstName: 'Demo',
		lastName: 'Kitchen',
		phone: '8090000000',
		email: COMMERCE_EMAIL,
		passwordHash: await hashPassword(COMMERCE_PASSWORD),
		isActive: true,
	});
};

const ensureCommerce = async (user, commerceType) => {
	const existing = await appContext.Commerces.findOne({userId: user._id});

	if (existing) return existing;

	return appContext.Commerces.create({
		userId: user._id,
		name: COMMERCE_NAME,
		openingTime: '08:00',
		closingTime: '22:00',
		commerceTypeId: commerceType._id,
	});
};

const ensureCategory = async (commerceId, name, description) => {
	const existing = await appContext.Categories.findOne({commerceId, name});

	if (existing) return existing;

	return appContext.Categories.create({commerceId, name, description});
};

const ensureProduct = async (commerceId, categoryId, product) => {
	const existing = await appContext.Products.findOne({
		commerceId,
		name: product.name,
	});

	if (existing) return existing;

	return appContext.Products.create({commerceId, categoryId, ...product});
};

export const seedDefaultCommerce = async () => {
	const commerceType = await ensureCommerceType();
	const user = await ensureUser();
	const commerce = await ensureCommerce(user, commerceType);

	const burgers = await ensureCategory(
		commerce._id,
		'Burgers',
		'Burgers and sandwiches.',
	);
	const drinks = await ensureCategory(
		commerce._id,
		'Drinks',
		'Cold and hot drinks.',
	);

	await ensureProduct(commerce._id, burgers._id, {
		name: 'Classic Burger',
		description: 'Beef burger with cheese, lettuce and tomato.',
		price: 350,
	});
	await ensureProduct(commerce._id, burgers._id, {
		name: 'Chicken Burger',
		description: 'Crispy chicken burger with lettuce and mayonnaise.',
		price: 320,
	});
	await ensureProduct(commerce._id, drinks._id, {
		name: 'Lemonade',
		description: 'Fresh lemonade with ice.',
		price: 95,
	});
};
