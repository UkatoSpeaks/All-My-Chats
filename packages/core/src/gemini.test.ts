import { describe, expect, it } from 'vitest';
import { htmlToText, isGeminiExport, parseGemini } from './index.ts';

const entry = (time: string, title: string, html?: string) => ({
	header: 'Gemini Apps',
	title,
	time,
	products: ['Gemini Apps'],
	...(html ? { safeHtmlItem: [{ html }] } : {})
});

// Takeout lists newest first.
const activity = [
	entry('2024-05-02T09:00:00.000Z', 'Prompted What is a monad?', '<p>A monad is a pattern.</p>'),
	entry('2024-05-01T10:10:00.000Z', 'Gave feedback: Good response'),
	entry('2024-05-01T10:05:00.000Z', 'Prompted On Vercel only', '<p>Refresh the session in <code>middleware.ts</code>.</p>'),
	entry('2024-05-01T10:00:00.000Z', 'Prompted Why do users get logged out?', '<p>Check cookies:</p><ul><li>SameSite</li><li>Domain</li></ul>')
];

describe('parseGemini', () => {
	it('groups prompts close in time into chats, oldest first, skipping other activity', () => {
		const chats = parseGemini(activity);
		expect(chats).toHaveLength(2);
		const [first, second] = chats;
		expect(first.id).toBe(`gemini:${Date.parse('2024-05-01T10:00:00.000Z')}`);
		expect(first.title).toBe('Why do users get logged out?');
		expect(first.updated).toBe(Date.parse('2024-05-01T10:05:00.000Z'));
		expect(first.messages.map((m) => [m.role, m.text])).toEqual([
			['user', 'Why do users get logged out?'],
			['assistant', 'Check cookies:\n- SameSite\n- Domain'],
			['user', 'On Vercel only'],
			['assistant', 'Refresh the session in middleware.ts.']
		]);
		expect(second.messages[0].text).toBe('What is a monad?');
	});

	it('skips malformed entries and rejects a file that is not a list', () => {
		expect(parseGemini([null, 'x', { title: 'Prompted hi' }, { title: 'Prompted hi', time: 'not a date' }])).toEqual([]);
		expect(() => parseGemini({})).toThrow(/list of activity/);
	});

	it('decodes entities and does not crash on bad ones', () => {
		expect(htmlToText('a &amp; b &lt;c&gt; &#39;d&#x27; &bogus; &#99999999;')).toBe("a & b <c> 'd' &bogus; &#99999999;");
	});

	it('tells a Gemini export from ChatGPT and Claude ones', () => {
		expect(isGeminiExport(activity)).toBe(true);
		expect(isGeminiExport([{ mapping: {} }])).toBe(false);
		expect(isGeminiExport([{ chat_messages: [] }])).toBe(false);
	});
});
