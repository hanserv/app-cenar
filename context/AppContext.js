import {connectDatabase} from '../config/connection.js';
import {environment} from '../config/environment.js';
import User from '../models/UserModel.js';
import Configuration from '../models/ConfigurationModel.js';
import Address from '../models/AddressModel.js';
import CommerceType from '../models/CommerceTypeModel.js';
import Commerce from '../models/CommerceModel.js';
import Category from '../models/CategoryModel.js';
import Product from '../models/ProductModel.js';
import Favorite from '../models/FavoriteModel.js';
import Order from '../models/OrderModel.js';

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
	Categories: Category,
	Products: Product,
	Favorites: Favorite,
	Orders: Order,
};
