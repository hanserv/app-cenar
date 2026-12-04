import {findActiveCommerceById} from './CommerceService.js';
import {findProductById, findProductsByIds} from './ProductService.js';
import {isValidId} from '../utils/id-helper.js';
import {round2} from '../utils/number-helper.js';

const emptyCart = (commerce = null) => ({
	commerceId: commerce ? String(commerce._id) : null,
	commerce,
	products: [],
	productIds: [],
	subtotal: 0,
	isEmpty: true,
});

const normalizeProductIds = (productIds) => {
	if (!Array.isArray(productIds)) return [];

	const seen = new Set();

	return productIds
		.map((productId) => String(productId))
		.filter((productId) => {
			if (!isValidId(productId) || seen.has(productId)) return false;

			seen.add(productId);
			return true;
		});
};

export const readCart = (session) => {
	const commerceId = session?.cart?.commerceId;

	return {
		commerceId:
			typeof commerceId === 'string' && isValidId(commerceId)
				? commerceId
				: null,
		productIds: normalizeProductIds(session?.cart?.productIds),
	};
};

export const writeCart = (session, commerceId, productIds) => {
	session.cart = {
		commerceId:
			typeof commerceId === 'string' && isValidId(commerceId)
				? commerceId
				: null,
		productIds: normalizeProductIds(productIds),
	};
};

export const startCartForCommerce = (session, commerceId) => {
	const id = String(commerceId ?? '');

	if (!isValidId(id)) return;

	const cart = readCart(session);

	if (cart.commerceId === id) return;

	writeCart(session, id, []);
};

export const clearCart = (session) => {
	writeCart(session, null, []);
};

export const rebuildCart = async (cartData) => {
	const commerceId = String(cartData?.commerceId ?? '');

	if (!isValidId(commerceId)) return emptyCart();

	const commerce = await findActiveCommerceById(commerceId);

	if (!commerce) return emptyCart();

	const requestedIds = normalizeProductIds(cartData?.productIds);

	if (requestedIds.length === 0) return emptyCart(commerce);

	const products = await findProductsByIds(commerceId, requestedIds);
	const productsById = new Map(
		products.map((product) => [String(product._id), product]),
	);
	const orderedProducts = requestedIds
		.map((productId) => productsById.get(productId))
		.filter(Boolean);
	const subtotal = round2(
		orderedProducts.reduce((sum, product) => sum + Number(product.price), 0),
	);

	return {
		commerceId: String(commerce._id),
		commerce,
		products: orderedProducts,
		productIds: orderedProducts.map((product) => String(product._id)),
		subtotal,
		isEmpty: orderedProducts.length === 0,
	};
};

export const refreshCart = async (session) => {
	const cart = await rebuildCart(readCart(session));

	writeCart(session, cart.commerceId, cart.productIds);

	return cart;
};

export const addProduct = async (session, productId) => {
	const cart = readCart(session);
	const id = String(productId ?? '');

	if (!isValidId(id)) {
		return {status: 'unavailable', commerceId: cart.commerceId};
	}

	const product = await findProductById(id);

	if (!product) {
		return {status: 'unavailable', commerceId: cart.commerceId};
	}

	if (!cart.commerceId || cart.commerceId !== String(product.commerceId)) {
		return {status: 'unavailable', commerceId: cart.commerceId};
	}

	const commerce = await findActiveCommerceById(cart.commerceId);

	if (!commerce) {
		return {status: 'unavailable', commerceId: cart.commerceId};
	}

	if (cart.productIds.includes(id)) {
		return {status: 'already', commerceId: cart.commerceId};
	}

	writeCart(session, cart.commerceId, [...cart.productIds, id]);

	return {status: 'added', commerceId: cart.commerceId};
};

export const removeProduct = (session, productId) => {
	const cart = readCart(session);
	const id = String(productId ?? '');

	if (cart.productIds.includes(id)) {
		writeCart(
			session,
			cart.commerceId,
			cart.productIds.filter((product) => product !== id),
		);
	}

	return {commerceId: cart.commerceId};
};
