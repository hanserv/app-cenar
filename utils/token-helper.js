import crypto from 'crypto';

const TOKEN_PATTERN = /^[a-f\d]{64}$/;

export const generateToken = () => crypto.randomBytes(32).toString('hex');

export const isValidToken = (token) =>
	typeof token === 'string' && TOKEN_PATTERN.test(token);
