import fs from 'fs/promises';
import path from 'path';
import {uploadsDir} from '../config/environment.js';
import {UPLOAD_FOLDERS} from '../constants/upload.js';

export const getUploadFolderPath = (folder) => path.join(uploadsDir, folder);

export const ensureUploadFolders = async () => {
	await Promise.all(
		Object.values(UPLOAD_FOLDERS).map((folder) =>
			fs.mkdir(getUploadFolderPath(folder), {
				recursive: true,
			}),
		),
	);
};

const removeIfExists = async (filePath) => {
	try {
		await fs.unlink(filePath);
	} catch (error) {
		if (error.code !== 'ENOENT') {
			console.error(`Could not delete file ${filePath}:`, error.message);
		}
	}
};

export const deleteFile = async (folder, fileName) => {
	if (!fileName) return;

	await removeIfExists(
		path.join(getUploadFolderPath(folder), path.basename(fileName)),
	);
};

export const discardUploadedFiles = async (req) => {
	const files = [
		...(req.file ? [req.file] : []),
		...(Array.isArray(req.files) ? req.files : []),
	];

	await Promise.all(files.map((file) => removeIfExists(file.path)));
};
