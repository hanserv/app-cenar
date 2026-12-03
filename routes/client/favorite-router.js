import express from 'express';
import {
	getIndex,
	postAdd,
	postRemove,
} from '../../controllers/client/FavoriteController.js';
import {requireAuth, requireRole} from '../../middlewares/auth-middleware.js';
import {validateWithRedirect} from '../../middlewares/validate-middleware.js';
import {favoriteValidator} from '../../validators/favorite-validator.js';
import {safeClientReturnTo} from '../../utils/redirect-helper.js';
import {ROLES} from '../../constants/roles.js';

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.CLIENT));

const redirectBack = (req) => safeClientReturnTo(req.body.returnTo);

router.get('/index', getIndex);
router.post(
	'/add',
	favoriteValidator,
	validateWithRedirect(redirectBack),
	postAdd,
);
router.post(
	'/remove',
	favoriteValidator,
	validateWithRedirect(redirectBack),
	postRemove,
);

export default router;
