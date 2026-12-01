import express from 'express';
import {getIndex} from '../controllers/HomeController.js';

const router = express.Router();

router.get('/', getIndex);
router.get('/health', (req, res) => {
	res.json({status: 'ok'});
});

export default router;
