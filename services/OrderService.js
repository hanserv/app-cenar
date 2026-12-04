import mongoose from 'mongoose';
import appContext from '../context/AppContext.js';
import {ORDER_STATUS} from '../constants/order-status.js';
import {ROLES} from '../constants/roles.js';
import {isValidId} from '../utils/id-helper.js';
import {round2} from '../utils/number-helper.js';
import {findOwnedAddress} from './AddressService.js';
import {rebuildCart} from './CartService.js';
import {getItbis} from './ConfigurationService.js';

export const calculateTotals = (subtotal, itbisPercentage) => {
	const subtotalValue = round2(subtotal);
	const itbisValue = Number(itbisPercentage);
	const safeItbis = Number.isFinite(itbisValue) ? itbisValue : 0;
	const itbisAmount = round2((subtotalValue * safeItbis) / 100);
	const total = round2(subtotalValue + itbisAmount);

	return {
		subtotal: subtotalValue,
		itbisPercentage: safeItbis,
		itbisAmount,
		total,
	};
};

export const createOrder = async (clientId, cartData, addressId) => {
	const cart = await rebuildCart(cartData);

	if (cart.isEmpty) return {status: 'empty'};

	const address = await findOwnedAddress(addressId, clientId);

	if (!address) return {status: 'invalidAddress'};

	const itbisPercentage = await getItbis();
	const totals = calculateTotals(cart.subtotal, itbisPercentage);

	const order = await appContext.Orders.create({
		clientId,
		commerceId: cart.commerce._id,
		deliveryId: null,
		items: cart.products.map((product) => ({
			productId: product._id,
			name: product.name,
			description: product.description,
			imageFileName: product.imageFileName,
			price: product.price,
			quantity: 1,
		})),
		address: {
			name: address.name,
			description: address.description,
		},
		subtotal: totals.subtotal,
		itbisPercentage: totals.itbisPercentage,
		itbisAmount: totals.itbisAmount,
		total: totals.total,
		status: ORDER_STATUS.PENDING,
	});

	return {status: 'created', order};
};

const toObjectId = (id) =>
	id instanceof mongoose.Types.ObjectId
		? id
		: new mongoose.Types.ObjectId(String(id));

const findOrderList = (match) =>
	appContext.Orders.aggregate([
		{$match: match},
		{$sort: {createdAt: -1}},
		{
			$lookup: {
				from: 'commerces',
				localField: 'commerceId',
				foreignField: '_id',
				as: 'commerce',
			},
		},
		{$unwind: {path: '$commerce', preserveNullAndEmptyArrays: true}},
		{
			$project: {
				status: 1,
				total: 1,
				createdAt: 1,
				productCount: {$size: '$items'},
				commerceName: {$ifNull: ['$commerce.name', '']},
				commerceLogoFileName: '$commerce.logoFileName',
			},
		},
	]);

export const findOrdersForClient = (clientId) =>
	isValidId(String(clientId))
		? findOrderList({clientId: toObjectId(clientId)})
		: Promise.resolve([]);

export const findOrdersForCommerce = (commerceId) =>
	isValidId(String(commerceId))
		? findOrderList({commerceId: toObjectId(commerceId)})
		: Promise.resolve([]);

export const findOrdersForDelivery = (deliveryId) =>
	isValidId(String(deliveryId))
		? findOrderList({deliveryId: toObjectId(deliveryId)})
		: Promise.resolve([]);

export const findClientOrderDetail = async (orderId, clientId) => {
	if (!isValidId(String(orderId))) return null;

	const order = await appContext.Orders.findOne({
		_id: orderId,
		clientId,
	}).lean();

	if (!order) return null;

	const commerce = await appContext.Commerces.findById(order.commerceId)
		.select('name logoFileName')
		.lean();

	return {order, commerce};
};

export const findCommerceOrderDetail = async (orderId, commerceId) => {
	if (!isValidId(String(orderId))) return null;

	const order = await appContext.Orders.findOne({
		_id: orderId,
		commerceId,
	}).lean();

	if (!order) return null;

	const [commerce, delivery] = await Promise.all([
		appContext.Commerces.findById(order.commerceId)
			.select('name logoFileName')
			.lean(),
		order.deliveryId
			? appContext.Users.findById(order.deliveryId)
					.select('firstName lastName')
					.lean()
			: null,
	]);

	return {order, commerce, delivery};
};

export const findDeliveryOrderDetail = async (orderId, deliveryId) => {
	if (!isValidId(String(orderId))) return null;

	const order = await appContext.Orders.findOne({
		_id: orderId,
		deliveryId,
	}).lean();

	if (!order) return null;

	if (order.status === ORDER_STATUS.COMPLETED) {
		delete order.address;
	}

	const commerce = await appContext.Commerces.findById(order.commerceId)
		.select('name logoFileName')
		.lean();

	return {order, commerce};
};

const releaseDelivery = async (deliveryId, orderId) => {
	try {
		await appContext.Users.updateOne(
			{_id: deliveryId},
			{$set: {isAvailable: true}},
		);
	} catch (error) {
		console.error(
			`Could not mark delivery ${deliveryId} as available (order ${orderId}):`,
			error.message,
		);
	}
};

export const assignDelivery = async (orderId, commerceId) => {
	if (!isValidId(String(orderId))) return {status: 'notFound'};

	const order = await appContext.Orders.findOne({
		_id: orderId,
		commerceId,
	})
		.select('status')
		.lean();

	if (!order) return {status: 'notFound'};

	if (order.status !== ORDER_STATUS.PENDING) {
		return {status: 'cannotAssign'};
	}

	const delivery = await appContext.Users.findOneAndUpdate(
		{role: ROLES.DELIVERY, isActive: true, isAvailable: true},
		{$set: {isAvailable: false}},
		{sort: {updatedAt: 1}, returnDocument: 'after'},
	)
		.select('_id')
		.lean();

	if (!delivery) return {status: 'noDelivery'};

	let assignedOrder;

	try {
		assignedOrder = await appContext.Orders.findOneAndUpdate(
			{_id: orderId, commerceId, status: ORDER_STATUS.PENDING},
			{
				$set: {
					status: ORDER_STATUS.IN_PROGRESS,
					deliveryId: delivery._id,
				},
			},
			{returnDocument: 'after'},
		).lean();
	} catch (error) {
		await releaseDelivery(delivery._id, orderId);
		throw error;
	}

	if (!assignedOrder) {
		await releaseDelivery(delivery._id, orderId);
		return {status: 'cannotAssign'};
	}

	return {status: 'assigned', order: assignedOrder};
};

export const completeOrder = async (orderId, deliveryId) => {
	if (!isValidId(String(orderId))) return {status: 'cannotComplete'};

	const order = await appContext.Orders.findOneAndUpdate(
		{
			_id: orderId,
			deliveryId,
			status: ORDER_STATUS.IN_PROGRESS,
		},
		{
			$set: {
				status: ORDER_STATUS.COMPLETED,
				completedAt: new Date(),
			},
		},
		{returnDocument: 'after'},
	).lean();

	if (!order) return {status: 'cannotComplete'};

	await releaseDelivery(deliveryId, orderId);

	return {status: 'completed', order};
};
