import path from 'path';
import nodemailer from 'nodemailer';
import {create} from 'express-handlebars';
import {mailConfig} from '../config/environment.js';
import {projectRoot} from '../utils/paths.js';

const isMailConfigured = Boolean(mailConfig.host);

const transport = isMailConfigured
	? nodemailer.createTransport({
			host: mailConfig.host,
			port: mailConfig.port,
			secure: mailConfig.port === 465,
			auth: mailConfig.user
				? {
						user: mailConfig.user,
						pass: mailConfig.password,
					}
				: undefined,
		})
	: nodemailer.createTransport({jsonTransport: true});

const emailRenderer = create({extname: 'hbs', defaultLayout: false});

export const sendTemplateMail = async ({to, subject, template, data, text}) => {
	const html = await emailRenderer.render(
		path.join(projectRoot, 'views', 'emails', `${template}.hbs`),
		data,
		{
			layout: false,
		},
	);

	await transport.sendMail({from: mailConfig.from, to, subject, text, html});

	if (!isMailConfigured) {
		console.log(
			`[Email not sent, MAIL_HOST is empty]\nTo: ${to}\nSubject: ${subject}\n${text}`,
		);
	}
};
