import express from 'express';
import {getCatalog} from '../../controllers/client/CatalogController.js';
import {getCommerceList} from '../../controllers/client/CommerceListController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.CLIENT));

router.get('/:typeId', getCommerceList);
router.get('/:commerceId/catalog', getCatalog);

export default router;
