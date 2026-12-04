import mongoose from 'mongoose';
import appContext from '../context/AppContext.js';
import {ORDER_STATUS} from '../constants/order-status.js';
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

export const findOrdersForClient = (clientId) => {
	const clientObjectId =
		clientId instanceof mongoose.Types.ObjectId
			? clientId
			: new mongoose.Types.ObjectId(String(clientId));

	return appContext.Orders.aggregate([
		{$match: {clientId: clientObjectId}},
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
};

export const findClientOrderDetail = async (orderId, clientId) => {
	if (!isValidId(orderId)) return null;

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
