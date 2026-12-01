import {appUrl} from '../config/environment.js';

export const buildAppUrl = (pathName) => `${appUrl}${pathName}`;
