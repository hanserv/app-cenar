import express from 'express';
import {
	getIndex,
	getCreate,
	postCreate,
	getEdit,
	postEdit,
	getDelete,
	postDelete,
} from '../../controllers/admin/CommerceTypeController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {createImageUpload} from '../../middlewares/upload-middleware.js';
import {validate} from '../../middlewares/validate-middleware.js';
import {
	commerceTypeCreateValidator,
	commerceTypeEditValidator,
} from '../../validators/commerce-type-validator.js';
import {findCommerceTypeById} from '../../services/CommerceTypeService.js';
import {UPLOAD_FOLDERS} from '../../constants/upload.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.ADMIN));

const createViewData = (req) => ({
	pageTitle: 'New commerce type',
	isEdit: false,
	commerceType: {
		name: req.body.name,
		description: req.body.description,
	},
});

const editViewData = async (req) => {
	const currentCommerceType = await findCommerceTypeById(req.body.id);

	return {
		pageTitle: 'Edit commerce type',
		isEdit: true,
		commerceType: {
			_id: req.body.id,
			name: req.body.name,
			description: req.body.description,
			iconFileName: currentCommerceType?.iconFileName,
		},
	};
};

router.get('/', (req, res) => res.redirect('/admin/commerce-types/index'));
router.get('/index', getIndex);

router.get('/create', getCreate);
router.post(
	'/create',
	createImageUpload({folder: UPLOAD_FOLDERS.ICONS}),
	commerceTypeCreateValidator,
	validate('admin/commerce-types/create', createViewData),
	postCreate,
);

router.get('/edit/:id', getEdit);
router.post(
	'/edit',
	createImageUpload({folder: UPLOAD_FOLDERS.ICONS}),
	commerceTypeEditValidator,
	validate('admin/commerce-types/edit', editViewData),
	postEdit,
);

router.get('/delete/:id', getDelete);
router.post('/delete', postDelete);

export default router;
