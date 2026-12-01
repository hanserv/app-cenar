import path from 'path';
import dotenv from 'dotenv';
import {projectRoot} from '../utils/paths.js';

const VALID_ENVIRONMENTS = ['development', 'qa', 'production'];

export const environment = process.env.NODE_ENV;

if (!VALID_ENVIRONMENTS.includes(environment)) {
	throw new Error(
		`NODE_ENV must be one of: ${VALID_ENVIRONMENTS.join(', ')}. Use "npm run dev", "npm run qa" or "npm start".`,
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

export const sessionSecret = requireVariable('SESSION_SECRET');

const uploadsPath = process.env.UPLOADS_DIR || 'public/uploads';

export const uploadsDir = path.isAbsolute(uploadsPath)
	? uploadsPath
	: path.join(projectRoot, uploadsPath);

export const defaultAdmin = {
	email: requireVariable('DEFAULT_ADMIN_EMAIL').toLowerCase(),
	userName: requireVariable('DEFAULT_ADMIN_USERNAME').toLowerCase(),
	password: requireVariable('DEFAULT_ADMIN_PASSWORD'),
};

// export const seedDemoData =
// 	environment === 'development' && process.env.SEED_DEMO_DATA === 'true';

export const seedDemoData = process.env.SEED_DEMO_DATA === 'true';

export const appUrl = requireVariable('APP_URL').replace(/\/$/, '');

export const mailConfig = {
	host: process.env.MAIL_HOST,
	port: Number(process.env.MAIL_PORT) || 587,
	user: process.env.MAIL_USER,
	password: process.env.MAIL_PASSWORD,
	from: process.env.MAIL_FROM || 'AppCenar <no-reply@appcenar.com>',
};
