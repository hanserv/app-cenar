import mongoose from 'mongoose';
import {mongoUri} from './environment.js';

export const connectDatabase = async () => {
	await mongoose.connect(mongoUri, {serverSelectionTimeoutMS: 5000});
	return mongoose.connection;
};

export default mongoose;
