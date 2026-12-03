import {validationResult} from 'express-validator';
import {discardUploadedFiles} from '../services/FileService.js';

export const validate = (viewName, buildViewData = () => ({})) => {
	return async (req, res, next) => {
		const messages = [
			...validationResult(req)
				.array()
				.map((error) => error.msg),
			...(req.uploadErrors ?? []),
		];

		if (messages.length === 0) return next();

		try {
			await discardUploadedFiles(req);

			const viewData = await buildViewData(req);

			res.status(422).render(viewName, {
				...viewData,
				errors: [...new Set(messages)],
				formData: req.body,
			});
		} catch (error) {
			next(error);
		}
	};
};

export const validateWithRedirect = (getRedirectPath) => {
	return async (req, res, next) => {
		const messages = [
			...validationResult(req)
				.array()
				.map((error) => error.msg),
			...(req.uploadErrors ?? []),
		];

		if (messages.length === 0) return next();

		try {
			await discardUploadedFiles(req);

			req.flash('error', messages[0]);
			res.redirect(getRedirectPath(req));
		} catch (error) {
			next(error);
		}
	};
};
