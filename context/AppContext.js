import {connectDatabase} from '../config/connection.js';
import {environment} from '../config/environment.js';
import User from '../models/UserModel.js';
import Configuration from '../models/ConfigurationModel.js';
import Address from '../models/AddressModel.js';
import CommerceType from '../models/CommerceTypeModel.js';
import Commerce from '../models/CommerceModel.js';

const connect = async () => {
	const connection = await connectDatabase();
	console.log(`Database connection OK (${environment}, ${connection.name})`);
};

export default {
	connect,
	Users: User,
	Configurations: Configuration,
	Addresses: Address,
	CommerceTypes: CommerceType,
	Commerces: Commerce,
};
