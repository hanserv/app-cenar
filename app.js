import express from 'express';
import {engine} from 'express-handlebars';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import flash from 'connect-flash';
import path from 'path';
import {
	port,
	environment,
	mongoUri,
	sessionSecret,
	uploadsDir,
} from './config/environment.js';
import appContext from './context/AppContext.js';
import {projectRoot} from './utils/paths.js';
import {localsMiddleware} from './middlewares/locals-middleware.js';
import indexRoutes from './routes/index-router.js';
import authRoutes from './routes/auth/auth-router.js';
import {runSeeds} from './seeds/run-seeds.js';
import {ensureUploadFolders} from './services/FileService.js';
import mongoose from './config/connection.js';
import addressRoutes from './routes/client/address-router.js';
import clientHomeRoutes from './routes/client/home-router.js';
import clientCommerceRoutes from './routes/client/commerce-router.js';
import clientCartRoutes from './routes/client/cart-router.js';
import clientCheckoutRoutes from './routes/client/checkout-router.js';
import clientOrderRoutes from './routes/client/order-router.js';
import clientFavoriteRoutes from './routes/client/favorite-router.js';
import clientProfileRoutes from './routes/client/profile-router.js';
import {
	ORDER_STATUS_BADGES,
	ORDER_STATUS_LABELS,
} from './constants/order-status.js';
import adminHomeRoutes from './routes/admin/admin-home-router.js';
import adminClientRoutes from './routes/admin/client-list-router.js';
import adminDeliveryRoutes from './routes/admin/delivery-list-router.js';
import adminCommerceRoutes from './routes/admin/commerce-list-router.js';
import adminConfigurationRoutes from './routes/admin/configuration-router.js';
import adminAdministratorRoutes from './routes/admin/administrator-router.js';
import adminCommerceTypeRoutes from './routes/admin/commerce-type-router.js';
import commerceProfileRoutes from './routes/commerce/profile-router.js';
import commerceCategoryRoutes from './routes/commerce/category-router.js';
import commerceProductRoutes from './routes/commerce/product-router.js';
import commerceHomeRoutes from './routes/commerce/home-router.js';
import commerceOrderRoutes from './routes/commerce/order-router.js';
import deliveryHomeRoutes from './routes/delivery/home-router.js';
import deliveryOrderRoutes from './routes/delivery/order-router.js';
import deliveryProfileRoutes from './routes/delivery/profile-router.js';

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24;

const app = express();

app.set('trust proxy', 1);

app.engine(
	'hbs',
	engine({
		extname: 'hbs',
		defaultLayout: 'layout',
		layoutsDir: 'views/layouts',
		partialsDir: 'views/partials',
		helpers: {
			eq: (a, b) => a === b,
			isActive: (currentPath, prefix) => currentPath.startsWith(prefix),
			formatMoney: (value) =>
				`$${Number(value ?? 0).toLocaleString('en-US', {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2,
				})}`,
			formatDateTime: (value) =>
				value ? new Date(value).toLocaleString('en-US') : '',
			orderStatusLabel: (status) => ORDER_STATUS_LABELS[status] ?? status,
			orderStatusBadge: (status) => ORDER_STATUS_BADGES[status] ?? 'secondary',
		},
	}),
);

app.set('view engine', 'hbs');
app.set('views', 'views');

app.use('/assets', express.static(path.join(projectRoot, 'public', 'assets')));
app.use('/uploads', express.static(uploadsDir));
app.use(express.urlencoded({extended: true}));

app.use(
	session({
		secret: sessionSecret,
		resave: false,
		saveUninitialized: false,
		store: MongoStore.create({
			mongoUrl: mongoUri,
			collectionName: 'sessions',
			ttl: SESSION_DURATION_MS / 1000,
		}),
		cookie: {
			httpOnly: true,
			sameSite: 'lax',
			secure: 'auto',
			maxAge: SESSION_DURATION_MS,
		},
	}),
);
app.use(flash());
app.use(localsMiddleware);

app.use(indexRoutes);
app.use('/auth', authRoutes);
app.use('/client', clientHomeRoutes);
app.use('/client/commerces', clientCommerceRoutes);
app.use('/client/cart', clientCartRoutes);
app.use('/client/checkout', clientCheckoutRoutes);
app.use('/client/orders', clientOrderRoutes);
app.use('/client/favorites', clientFavoriteRoutes);
app.use('/client/profile', clientProfileRoutes);
app.use('/client/addresses', addressRoutes);
app.use('/admin/clients', adminClientRoutes);
app.use('/admin/deliveries', adminDeliveryRoutes);
app.use('/admin/commerces', adminCommerceRoutes);
app.use('/admin/configuration', adminConfigurationRoutes);
app.use('/admin/administrators', adminAdministratorRoutes);
app.use('/admin/commerce-types', adminCommerceTypeRoutes);
app.use('/commerce/home', commerceHomeRoutes);
app.use('/commerce/profile', commerceProfileRoutes);
app.use('/commerce/categories', commerceCategoryRoutes);
app.use('/commerce/products', commerceProductRoutes);
app.use('/commerce/orders', commerceOrderRoutes);
app.use('/delivery/home', deliveryHomeRoutes);
app.use('/delivery/orders', deliveryOrderRoutes);
app.use('/delivery/profile', deliveryProfileRoutes);
app.use('/admin', adminHomeRoutes);

app.use((req, res) => {
	res.status(404).render('shared/404', {pageTitle: 'Page not found'});
});

app.use((error, req, res, next) => {
	console.error(error);
	res.status(500).render('shared/500', {pageTitle: 'Server error'});
});

try {
	await appContext.connect();
	await ensureUploadFolders();
	await runSeeds();

	const server = app.listen(port, () => {
		console.log(`Server running on http://localhost:${port} (${environment})`);
	});

	const shutdown = async () => {
		server.close();
		await mongoose.connection.close();
		process.exit(0);
	};

	process.on('SIGTERM', shutdown);
	process.on('SIGINT', shutdown);
} catch (error) {
	console.error('Unable to connect to the database:', error.message);
	process.exit(1);
}
