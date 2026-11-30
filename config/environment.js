import dotenv from 'dotenv';

const VALID_ENVIRONMENTS = ['development', 'qa'];

export const environment = process.env.NODE_ENV;

if (!VALID_ENVIRONMENTS.includes(environment)) {
	throw new Error(
		`NODE_ENV must be one of: ${VALID_ENVIRONMENTS.join(', ')}. Use "npm run dev" or "npm run qa".`,
	);
}

dotenv.config({path: `.env.${environment}`});

const requireVariable = (name) => {
	const value = process.env[name];

	if (!value) {
		throw new Error(
			`Missing environment variable ${name} in .env.${environment}`,
		);
	}

	return value;
};

export const port = Number(process.env.PORT) || 8080;

export const mongoUri = requireVariable('MONGODB_URI');
