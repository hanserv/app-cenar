import {validationResult} from 'express-validator';

export const validate = (viewName, buildViewData = () => ({})) => {
	return async (req, res, next) => {
		const result = validationResult(req);

		if (result.isEmpty()) return next();

		try {
			const errors = [...new Set(result.array().map((error) => error.msg))];
			const viewData = await buildViewData(req);

			res.status(422).render(viewName, {
				...viewData,
				errors,
				formData: req.body,
			});
		} catch (error) {
			next(error);
		}
	};
};
