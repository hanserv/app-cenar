import appContext from '../context/AppContext.js';
import {isValidId} from '../utils/id-helper.js';

export const findAllCommerceTypes = () =>
	appContext.CommerceTypes.find().sort({name: 1}).lean();

export const anyCommerceTypeExists = () => appContext.CommerceTypes.exists({});

export const commerceTypeExists = async (commerceTypeId) => {
	if (!isValidId(commerceTypeId)) return false;

	return Boolean(await appContext.CommerceTypes.exists({_id: commerceTypeId}));
};
