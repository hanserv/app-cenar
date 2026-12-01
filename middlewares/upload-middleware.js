import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import {getUploadFolderPath} from '../services/FileService.js';
import {
	ALLOWED_IMAGE_EXTENSIONS,
	ALLOWED_IMAGE_MIME_TYPES,
	MAX_IMAGE_SIZE_MB,
	UPLOAD_MESSAGES,
} from '../constants/upload.js';

export const createImageUpload = ({
	folder,
	fieldName = 'image',
	maxSizeMb = MAX_IMAGE_SIZE_MB,
}) => {
	const storage = multer.diskStorage({
		destination: (req, file, callback) => {
			callback(null, getUploadFolderPath(folder));
		},
		filename: (req, file, callback) => {
			const extension = path.extname(file.originalname).toLowerCase();
			callback(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
		},
	});

	const fileFilter = (req, file, callback) => {
		const extension = path.extname(file.originalname).toLowerCase();
		const isValid =
			ALLOWED_IMAGE_EXTENSIONS.includes(extension) &&
			ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype);

		if (!isValid) {
			req.uploadErrors = [
				...(req.uploadErrors ?? []),
				UPLOAD_MESSAGES.INVALID_FORMAT,
			];
			return callback(null, false);
		}

		callback(null, true);
	};

	const upload = multer({
		storage,
		fileFilter,
		limits: {
			fileSize: maxSizeMb * 1024 * 1024,
		},
	}).single(fieldName);

	return (req, res, next) => {
		upload(req, res, (error) => {
			if (error instanceof multer.MulterError) {
				const message =
					error.code === 'LIMIT_FILE_SIZE'
						? `The image must not exceed ${maxSizeMb} MB.`
						: UPLOAD_MESSAGES.FAILED;

				req.uploadErrors = [...(req.uploadErrors ?? []), message];
				return next();
			}

			if (error) return next(error);

			next();
		});
	};
};
