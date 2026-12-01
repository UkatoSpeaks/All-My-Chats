import type { Chat, Message } from './index.ts';

// Gemini export (Google Takeout › My Activity › Gemini Apps, format JSON): MyActivity.json is an array of
// activity entries, newest first: { header, title: "Prompted <prompt>", time, safeHtmlItem: [{ html: <reply> }] }.
// There is no conversation id, so prompts less than GAP apart are grouped into one chat.
// The file comes from the user, so every field is checked; a malformed entry is skipped, not fatal.

const GAP = 30 * 60 * 1000;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

// Workers have no DOMParser, and the reply HTML is simple (p, li, pre, br), so tags are stripped by hand.
export function htmlToText(html: string): string {
	return html
		.replace(/<(br|\/p|\/li|\/h\d|\/pre|\/tr|\/div)[^>]*>/gi, '\n')
		.replace(/<li[^>]*>/gi, '- ')
		.replace(/<[^>]*>/g, '')
		.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
			if (e[0] !== '#') return entities[e.toLowerCase()] ?? m;
			const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
			return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
		})
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

type Turn = { time: number; prompt: string; reply: string };

function turnOf(e: unknown): Turn | null {
	if (!isObj(e) || typeof e.title !== 'string') return null;
	const time = typeof e.time === 'string' ? Date.parse(e.time) : NaN;
	if (Number.isNaN(time)) return null;
	const prompted = /^Prompted\s+/i.test(e.title);
	const items = Array.isArray(e.safeHtmlItem) ? e.safeHtmlItem.filter(isObj) : [];
	const reply = htmlToText(items.map((i) => (typeof i.html === 'string' ? i.html : '')).join('\n'));
	// Entries without a reply and without "Prompted" are other activity (feedback, settings), not chat.
	if (!prompted && !reply) return null;
	const prompt = e.title.replace(/^Prompted\s+/i, '').trim();
	return prompt || reply ? { time, prompt, reply } : null;
}

export function parseGemini(json: unknown): Chat[] {
	if (!Array.isArray(json)) throw new Error('MyActivity.json should hold a list of activity entries');
	const turns = json.map(turnOf).filter((t): t is Turn => !!t).sort((a, b) => a.time - b.time);
	const chats: Chat[] = [];
	let group: Turn[] = [];
	const flush = () => {
		if (!group.length) return;
		const messages: Message[] = group.flatMap((t) => [
			...(t.prompt ? [{ role: 'user' as const, text: t.prompt, time: t.time }] : []),
			...(t.reply ? [{ role: 'assistant' as const, text: t.reply, time: t.time }] : [])
		]);
		const first = group[0];
		chats.push({
			// The first prompt's time is the id, so a later re-import that adds turns to this chat keeps it.
			id: `gemini:${first.time}`,
			source: 'gemini',
			title: (first.prompt || first.reply).slice(0, 60),
			created: first.time,
			updated: group[group.length - 1].time,
			messages
		});
		group = [];
	};
	for (const t of turns) {
		if (group.length && t.time - group[group.length - 1].time > GAP) flush();
		group.push(t);
	}
	flush();
	return chats;
}

export function isGeminiExport(json: unknown): boolean {
	return Array.isArray(json) && json.some((e) => isObj(e) && typeof e.header === 'string' && typeof e.time === 'string' && !('mapping' in e));
}
