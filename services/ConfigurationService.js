import appContext from '../context/AppContext.js';
import {
	CONFIGURATION_KEYS,
	DEFAULT_ITBIS,
} from '../constants/configuration-keys.js';

export const getItbis = async () => {
	const configuration = await appContext.Configurations.findOne({
		key: CONFIGURATION_KEYS.ITBIS,
	}).lean();

	return configuration?.value ?? DEFAULT_ITBIS;
};

export const updateItbis = (value) =>
	appContext.Configurations.findOneAndUpdate(
		{key: CONFIGURATION_KEYS.ITBIS},
		{$set: {value: Number(value)}},
		{returnDocument: 'after', upsert: true},
	).lean();
