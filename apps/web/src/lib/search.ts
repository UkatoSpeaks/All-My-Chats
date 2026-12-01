import MiniSearch from 'minisearch';
import type { Chat } from '@allmychats/core';

type Doc = { id: string; title: string; body: string };

// shortcut: the index is rebuilt in memory on load; fine for tens of thousands of chats, persist it if load gets slow.
export function buildIndex(chats: Chat[]) {
	const index = new MiniSearch<Doc>({
		fields: ['title', 'body'],
		searchOptions: { boost: { title: 3 }, prefix: true, fuzzy: 0.15, combineWith: 'AND' }
	});
	index.addAll(chats.map((c) => ({ id: c.id, title: c.title, body: c.messages.map((m) => m.text).join('\n') })));
	return index;
}

export type Piece = { text: string; hit: boolean };

// Split text into plain and matching pieces, so matches are marked without injecting HTML.
export function mark(text: string, terms: string[]): Piece[] {
	const words = terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
	if (!words.length) return [{ text, hit: false }];
	const split = new RegExp(`(${words.join('|')})`, 'gi');
	const isHit = new RegExp(`^(${words.join('|')})$`, 'i');
	return text.split(split).filter(Boolean).map((t) => ({ text: t, hit: isHit.test(t) }));
}

// A short excerpt around the first message line that holds a term.
export function excerpt(chat: Chat, terms: string[], width = 140): string {
	const lower = terms.map((t) => t.toLowerCase()).filter(Boolean);
	for (const m of chat.messages) {
		const at = lower.length ? Math.min(...lower.map((t) => m.text.toLowerCase().indexOf(t)).filter((i) => i >= 0)) : 0;
		if (Number.isFinite(at)) {
			const start = Math.max(0, at - width / 3);
			return (start ? '…' : '') + m.text.slice(start, start + width).replace(/\s+/g, ' ') + (start + width < m.text.length ? '…' : '');
		}
	}
	return chat.messages[0]?.text.slice(0, width) ?? '';
}
