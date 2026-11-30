import {connectDatabase} from '../config/connection.js';
import {environment} from '../config/environment.js';

const connect = async () => {
	const connection = await connectDatabase();
	console.log(`Database connection OK (${environment}, ${connection.name})`);
};

export default {
	connect,
};
