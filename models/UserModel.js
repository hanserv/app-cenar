import mongoose from 'mongoose';
import {ROLE_VALUES} from '../constants/roles.js';

const userSchema = new mongoose.Schema(
	{
		role: {
			type: String,
			enum: ROLE_VALUES,
			required: true,
		},
		firstName: {
			type: String,
			trim: true,
		},
		lastName: {
			type: String,
			trim: true,
		},
		phone: {
			type: String,
			trim: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		userName: {
			type: String,
			lowercase: true,
			trim: true,
		},
		idCard: {
			type: String,
			trim: true,
		},
		passwordHash: {
			type: String,
			required: true,
		},
		photoFileName: {
			type: String,
		},
		isActive: {
			type: Boolean,
			default: false,
		},
		isDefaultAdmin: {
			type: Boolean,
			default: false,
		},
		isAvailable: {
			type: Boolean,
			default: true,
		},
		activationToken: {
			type: String,
		},
		resetToken: {
			type: String,
		},
		resetTokenExpiresAt: {
			type: Date,
		},
	},
	{
		timestamps: true,
		collection: 'users',
	},
);

userSchema.index({userName: 1}, {unique: true, sparse: true});

export default mongoose.model('User', userSchema);
