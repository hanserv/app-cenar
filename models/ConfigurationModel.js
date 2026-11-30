import mongoose from 'mongoose';

const configurationSchema = new mongoose.Schema(
	{
		key: {
			type: String,
			required: true,
			unique: true,
			trim: true,
		},
		value: {
			type: Number,
			required: true,
		},
	},
	{
		timestamps: true,
		collection: 'configurations',
	},
);

export default mongoose.model('Configuration', configurationSchema);
