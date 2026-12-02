import mongoose from 'mongoose';
import {ORDER_STATUS, ORDER_STATUS_VALUES} from '../constants/order-status.js';

const orderItemSchema = new mongoose.Schema(
	{
		productId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Product',
			required: true,
		},
		name: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
		imageFileName: {
			type: String,
		},
		price: {
			type: Number,
			required: true,
		},
		quantity: {
			type: Number,
			required: true,
			default: 1,
		},
	},
	{
		_id: false,
	},
);

const orderAddressSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
	},
	{
		_id: false,
	},
);

const orderSchema = new mongoose.Schema(
	{
		clientId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		commerceId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Commerce',
			required: true,
		},
		deliveryId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			default: null,
		},
		address: {
			type: orderAddressSchema,
			required: true,
		},
		items: {
			type: [orderItemSchema],
			required: true,
		},
		subtotal: {
			type: Number,
			required: true,
		},
		itbisPercentage: {
			type: Number,
			required: true,
		},
		itbisAmount: {
			type: Number,
			required: true,
		},
		total: {
			type: Number,
			required: true,
		},
		status: {
			type: String,
			enum: ORDER_STATUS_VALUES,
			default: ORDER_STATUS.PENDING,
		},
		completedAt: {
			type: Date,
		},
	},
	{
		timestamps: true,
		collection: 'orders',
	},
);

orderSchema.index({commerceId: 1, createdAt: -1});
orderSchema.index({clientId: 1, createdAt: -1});
orderSchema.index({deliveryId: 1, status: 1});

export default mongoose.model('Order', orderSchema);
