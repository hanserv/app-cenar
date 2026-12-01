import appContext from '../context/AppContext.js';
import {isValidId} from '../utils/id-helper.js';

export const findAddressesByClient = (clientId) =>
	appContext.Addresses.find({clientId}).sort({createdAt: -1}).lean();

export const findOwnedAddress = async (addressId, clientId) => {
	if (!isValidId(addressId)) return null;

	return appContext.Addresses.findOne({_id: addressId, clientId}).lean();
};

export const createAddress = (clientId, {name, description}) =>
	appContext.Addresses.create({clientId, name, description});

export const updateOwnedAddress = async (
	addressId,
	clientId,
	{name, description},
) => {
	if (!isValidId(addressId)) return null;

	return appContext.Addresses.findOneAndUpdate(
		{_id: addressId, clientId},
		{name, description},
		{returnDocument: 'after'},
	).lean();
};

export const deleteOwnedAddress = async (addressId, clientId) => {
	if (!isValidId(addressId)) return null;

	return appContext.Addresses.findOneAndDelete({
		_id: addressId,
		clientId,
	}).lean();
};
