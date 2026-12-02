import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
	{
		commerceId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Commerce',
			required: true,
		},
		categoryId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Category',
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
		price: {
			type: Number,
			required: true,
			validate: {
				validator: (value) => value > 0,
				message: 'The price must be greater than 0.',
			},
		},
		imageFileName: {
			type: String,
		},
	},
	{
		timestamps: true,
		collection: 'products',
	},
);

productSchema.index({commerceId: 1});
productSchema.index({categoryId: 1});

export default mongoose.model('Product', productSchema);
