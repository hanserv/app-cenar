import {
	createAdministrator,
	findAdministratorById,
	findAdministrators,
	isProtectedAdministrator,
	toggleAdministratorStatus,
	updateAdministrator,
} from '../../services/AdministratorService.js';
import {ADMIN_MESSAGES, AUTH_MESSAGES} from '../../constants/messages.js';

const INDEX_PATH = '/admin/administrators/index';

const duplicateMessage = (field) =>
	field === 'userName'
		? AUTH_MESSAGES.USERNAME_TAKEN
		: AUTH_MESSAGES.EMAIL_TAKEN;

export const buildAdministratorViewData = (body) => ({
	_id: body.id,
	firstName: body.firstName,
	lastName: body.lastName,
	idCard: body.idCard,
	email: body.email,
	userName: body.userName,
});

const redirectNotFound = (req, res) => {
	req.flash('error', ADMIN_MESSAGES.ADMINISTRATOR_NOT_FOUND);
	res.redirect(INDEX_PATH);
};

const redirectProtected = (req, res) => {
	req.flash('error', ADMIN_MESSAGES.ADMINISTRATOR_PROTECTED);
	res.redirect(INDEX_PATH);
};

export const getIndex = async (req, res, next) => {
	try {
		const administrators = await findAdministrators();
		const administratorList = administrators.map((administrator) => {
			const isOwn = String(administrator._id) === String(req.user._id);

			return {
				...administrator,
				isOwn,
				isProtected: isOwn || administrator.isDefaultAdmin,
			};
		});

		res.render('admin/administrators/index', {
			pageTitle: 'Administrators',
			administratorList,
			hasAdministrators: administratorList.length > 0,
			usesStatusModal: true,
		});
	} catch (error) {
		next(error);
	}
};

export const getCreate = (req, res) => {
	res.render('admin/administrators/create', {
		pageTitle: 'New administrator',
	});
};

export const postCreate = async (req, res, next) => {
	try {
		const {duplicateField} = await createAdministrator(req.body);

		if (duplicateField) {
			return res.status(422).render('admin/administrators/create', {
				pageTitle: 'New administrator',
				errors: [duplicateMessage(duplicateField)],
				administrator: buildAdministratorViewData(req.body),
			});
		}

		req.flash('success', ADMIN_MESSAGES.ADMINISTRATOR_CREATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};

export const getEdit = async (req, res, next) => {
	try {
		const administrator = await findAdministratorById(req.params.id);

		if (!administrator) return redirectNotFound(req, res);

		if (isProtectedAdministrator(administrator, req.user)) {
			return redirectProtected(req, res);
		}

		res.render('admin/administrators/edit', {
			pageTitle: 'Edit administrator',
			administrator,
		});
	} catch (error) {
		next(error);
	}
};

export const postEdit = async (req, res, next) => {
	try {
		const result = await updateAdministrator(req.body.id, req.body, req.user);

		if (!result) return redirectNotFound(req, res);

		if (result.protected) return redirectProtected(req, res);

		if (result.duplicateField) {
			return res.status(422).render('admin/administrators/edit', {
				pageTitle: 'Edit administrator',
				errors: [duplicateMessage(result.duplicateField)],
				administrator: buildAdministratorViewData(req.body),
			});
		}

		req.flash('success', ADMIN_MESSAGES.ADMINISTRATOR_UPDATED);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};

export const postToggleStatus = async (req, res, next) => {
	try {
		const result = await toggleAdministratorStatus(req.body.id, req.user);

		if (!result) return redirectNotFound(req, res);

		if (result.protected) return redirectProtected(req, res);

		req.flash(
			'success',
			result.administrator.isActive
				? ADMIN_MESSAGES.USER_ACTIVATED
				: ADMIN_MESSAGES.USER_INACTIVATED,
		);
		res.redirect(INDEX_PATH);
	} catch (error) {
		next(error);
	}
};
