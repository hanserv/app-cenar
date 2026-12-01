import mongoose from 'mongoose';

const commerceSchema = new mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			unique: true,
		},
		name: {
			type: String,
			required: true,
			trim: true,
		},
		logoFileName: {
			type: String,
		},
		openingTime: {
			type: String,
			required: true,
			trim: true,
		},
		closingTime: {
			type: String,
			required: true,
			trim: true,
		},
		commerceTypeId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'CommerceType',
			required: true,
			index: true,
		},
	},
	{
		timestamps: true,
		collection: 'commerces',
	},
);

export default mongoose.model('Commerce', commerceSchema);
