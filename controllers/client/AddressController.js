import {
	findAddressesByClient,
	findOwnedAddress,
	createAddress,
	updateOwnedAddress,
	deleteOwnedAddress,
} from '../../services/AddressService.js';
import {ADDRESS_MESSAGES} from '../../constants/messages.js';

const INDEX_PATH = '/client/addresses/index';

const redirectNotFound = (req, res) => {
	req.flash('error', ADDRESS_MESSAGES.NOT_FOUND);
	res.redirect(INDEX_PATH);
};

export const getIndex = async (req, res, next) => {
	try {
		const addressList = await findAddressesByClient(req.user._id);

		res.render('client/address/index', {
			pageTitle: 'My addresses',
			addressList,
			hasAddresses: addressList.length > 0,
		});
	} catch (error) {
		next(error);
	}
};

export const getCreate = (req, res) => {
	res.render('client/address/create', {pageTitle: 'New address'});
};

export const postCreate = async (req, res, next) => {
	try {
		await createAddress(req.user._id, req.body);

		req.flash('success', ADDRESS_MESSAGES.CREATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};

export const getEdit = async (req, res, next) => {
	try {
		const address = await findOwnedAddress(req.params.id, req.user._id);

		if (!address) return redirectNotFound(req, res);

		res.render('client/address/edit', {pageTitle: 'Edit address', address});
	} catch (error) {
		next(error);
	}
};

export const postEdit = async (req, res, next) => {
	try {
		const address = await updateOwnedAddress(
			req.body.id,
			req.user._id,
			req.body,
		);

		if (!address) return redirectNotFound(req, res);

		req.flash('success', ADDRESS_MESSAGES.UPDATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};

export const getDelete = async (req, res, next) => {
	try {
		const address = await findOwnedAddress(req.params.id, req.user._id);

		if (!address) return redirectNotFound(req, res);

		res.render('client/address/delete', {pageTitle: 'Delete address', address});
	} catch (error) {
		next(error);
	}
};

export const postDelete = async (req, res, next) => {
	try {
		const address = await deleteOwnedAddress(req.body.id, req.user._id);

		if (!address) return redirectNotFound(req, res);

		req.flash('success', ADDRESS_MESSAGES.DELETED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};
