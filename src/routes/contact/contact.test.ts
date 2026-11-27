import { describe, expect, it } from 'vitest';
import {
	emailSubject,
	findLinkedIn,
	fromName,
	formPayload,
	isCaptchaUnsolved,
	parseReason,
	submitResult
} from './contact';

describe('parseReason', () => {
	it.each(['freelance', 'job', 'other'])('maps %s through', (value) => {
		expect(parseReason(value)).toBe(value);
	});
	it.each([null, '', 'nope', 'toString'])('gives an empty reason for %s', (value) => {
		expect(parseReason(value)).toBe('');
	});
});

describe('emailSubject', () => {
	it('names the reason and the sender', () => {
		expect(emailSubject('job', 'Ana')).toBe('Portfolio: Job opportunity from Ana');
	});
});

describe('formPayload', () => {
	const base = { name: 'Ana', email: 'a@b.c', message: 'Hi', budget: 'B', timeline: 'T' };

	it('keeps budget and timeline for freelance', () => {
		const payload = formPayload({ ...base, reason: 'freelance' }, 'key', 'x.com');
		expect(payload.budget).toBe('B');
		expect(payload.timeline).toBe('T');
	});
	it.each(['job', 'other'])('drops budget and timeline for %s', (reason) => {
		const payload = formPayload({ ...base, reason }, 'key', 'x.com');
		expect(payload).not.toHaveProperty('budget');
		expect(payload).not.toHaveProperty('timeline');
	});
	it('adds the access key, subject and sender name', () => {
		expect(formPayload({ ...base, reason: 'job' }, 'key', 'www.x.com')).toMatchObject({
			access_key: 'key',
			subject: 'Portfolio: Job opportunity from Ana',
			from_name: 'www.x.com',
			name: 'Ana'
		});
	});
});

describe('submitResult', () => {
	it('is sent for 200 with success true', () => {
		expect(submitResult(200, { success: true })).toBe('sent');
	});
	it.each([
		[200, { success: false }],
		[200, null],
		[400, { success: false }],
		[429, { success: false }],
		[500, { success: true }]
	])('is an error for %s %j', (status, body) => {
		expect(submitResult(status, body)).toBe('error');
	});
});

describe('isCaptchaUnsolved', () => {
	it('is true when the widget field is empty', () => {
		expect(isCaptchaUnsolved({ name: 'Ana', 'h-captcha-response': '' })).toBe(true);
	});
	it('is false when the widget field has a token', () => {
		expect(isCaptchaUnsolved({ name: 'Ana', 'h-captcha-response': 'token' })).toBe(false);
	});
	it('is false when there is no widget field', () => {
		expect(isCaptchaUnsolved({ name: 'Ana' })).toBe(false);
	});
});

describe('fromName', () => {
	it('is the host of the site URL without www.', () => {
		expect(fromName('https://www.example.com')).toBe('example.com');
		expect(fromName('https://example.com')).toBe('example.com');
	});
});

describe('findLinkedIn', () => {
	const github = { label: 'GitHub', url: 'https://github.com/a' };

	it('finds the link by its host, whatever the label', () => {
		const linkedIn = { label: 'Profile', url: 'https://www.linkedin.com/in/a/' };
		expect(findLinkedIn([github, linkedIn])).toBe(linkedIn);
	});
	it('ignores a LinkedIn label on another host', () => {
		expect(
			findLinkedIn([{ label: 'LinkedIn', url: 'https://example.com/linkedin.com' }])
		).toBeUndefined();
	});
});
