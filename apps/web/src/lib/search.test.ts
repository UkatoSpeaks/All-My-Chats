import { describe, expect, it } from 'vitest';
import type { Chat } from '@allmychats/core';
import { buildIndex, excerpt, mark } from './search';

const chat = (id: string, title: string, text: string): Chat => ({
	id, source: 'chatgpt', title, created: 0, updated: 0, messages: [{ role: 'user', text }]
});

describe('search', () => {
	const chats = [chat('a', 'Why we dropped Prisma', 'Cold starts on Vercel'), chat('b', 'Goa trip', 'A scooter beats cabs')];

	it('finds by title or message text, with prefixes', () => {
		const index = buildIndex(chats);
		expect(index.search('pris').map((r) => r.id)).toEqual(['a']);
		expect(index.search('scoot').map((r) => r.id)).toEqual(['b']);
	});

	it('marks matches without losing text', () => {
		const pieces = mark('Prisma and prisma', ['prisma']);
		expect(pieces.map((p) => p.text).join('')).toBe('Prisma and prisma');
		expect(pieces.filter((p) => p.hit)).toHaveLength(2);
	});

	it('cuts an excerpt around the match', () => {
		const long = chat('c', 't', 'x '.repeat(200) + 'needle ' + 'y '.repeat(200));
		expect(excerpt(long, ['needle'])).toContain('needle');
	});
});
