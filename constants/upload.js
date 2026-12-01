export const UPLOAD_FOLDERS = Object.freeze({
	PROFILES: 'profiles',
	LOGOS: 'logos',
	PRODUCTS: 'products',
	ICONS: 'icons',
});

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
export const ALLOWED_IMAGE_MIME_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
];
export const MAX_IMAGE_SIZE_MB = 5;

export const UPLOAD_MESSAGES = Object.freeze({
	INVALID_FORMAT:
		'Only images in .jpg, .jpeg, .png or .webp format are allowed.',
	TOO_LARGE: `The image must not exceed ${MAX_IMAGE_SIZE_MB} MB.`,
	FAILED: 'The image could not be uploaded.',
});
