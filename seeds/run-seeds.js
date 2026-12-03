import {seedDefaultAdmin} from './admin-seed.js';
import {seedConfiguration} from './configuration-seed.js';
import {seedDefaultClient} from './client-seed.js';
import {seedDefaultDelivery} from './delivery-seed.js';
import {seedDefaultCommerce} from './commerce-seed.js';
import {seedDemoData} from '../config/environment.js';

export const runSeeds = async () => {
	await seedConfiguration();
	await seedDefaultAdmin();

	if (seedDemoData) {
		await seedDefaultClient();
		await seedDefaultDelivery();
		await seedDefaultCommerce();
	}
};
