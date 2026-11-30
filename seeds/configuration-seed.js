import appContext from '../context/AppContext.js';
import {
	CONFIGURATION_KEYS,
	DEFAULT_ITBIS,
} from '../constants/configuration-keys.js';

export const seedConfiguration = async () => {
	await appContext.Configurations.updateOne(
		{key: CONFIGURATION_KEYS.ITBIS},
		{$setOnInsert: {value: DEFAULT_ITBIS}},
		{upsert: true},
	);
};
