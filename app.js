import {port, environment} from './config/environment.js';
import appContext from './context/AppContext.js';

try {
	await appContext.connect();
	console.log(`Environment: ${environment}, port: ${port}`);
} catch (error) {
	console.error('Unable to connect to the database:', error.message);
	process.exit(1);
}
