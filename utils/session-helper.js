export const regenerateSession = (req) =>
	new Promise((resolve, reject) => {
		req.session.regenerate((error) => (error ? reject(error) : resolve()));
	});

export const saveSession = (req) =>
	new Promise((resolve, reject) => {
		req.session.save((error) => (error ? reject(error) : resolve()));
	});

export const destroySession = (req) =>
	new Promise((resolve, reject) => {
		req.session.destroy((error) => (error ? reject(error) : resolve()));
	});
