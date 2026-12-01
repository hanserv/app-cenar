import mongoose from 'mongoose';

const commerceTypeSchema = new mongoose.Schema(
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
		iconFileName: {
			type: String,
		},
	},
	{
		timestamps: true,
		collection: 'commerce_types',
	},
);

export default mongoose.model('CommerceType', commerceTypeSchema);
