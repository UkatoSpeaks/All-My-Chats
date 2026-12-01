import type { Chat, Message } from './index.ts';

// Claude export (claude.ai Settings › Privacy › Export data): conversations.json is an array of
// { uuid, name, created_at, updated_at, chat_messages: [{ uuid, sender, text, content, created_at, parent_message_uuid? }] }.
// Newer exports keep every branch of an edited prompt and link them by parent_message_uuid;
// we read back from the last message so only the branch the user last saw is kept.
// The file comes from the user, so every field is checked; a malformed conversation is skipped, not fatal.

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const ms = (v: unknown): number | undefined => {
	const t = typeof v === 'string' ? Date.parse(v) : NaN;
	return Number.isNaN(t) ? undefined : t;
};

function textOf(m: Record<string, unknown>): string {
	// `content` blocks are the full message (text plus tool calls); fall back to the flat `text` field.
	const blocks = Array.isArray(m.content) ? m.content.filter(isObj) : [];
	const fromBlocks = blocks
		.filter((b) => b.type === 'text' && typeof b.text === 'string')
		.map((b) => b.text as string)
		.join('\n')
		.trim();
	return fromBlocks || (typeof m.text === 'string' ? m.text.trim() : '');
}

function branchOf(raw: Record<string, unknown>[]): Record<string, unknown>[] {
	if (!raw.some((m) => typeof m.parent_message_uuid === 'string')) return raw;
	const byId = new Map(raw.filter((m) => typeof m.uuid === 'string').map((m) => [m.uuid as string, m]));
	const out: Record<string, unknown>[] = [];
	const seen = new Set<unknown>();
	for (let m: Record<string, unknown> | undefined = raw[raw.length - 1]; m && !seen.has(m); m = byId.get(m.parent_message_uuid as string)) {
		seen.add(m); // a cycle in a broken file must not loop forever
		out.push(m);
	}
	return out.reverse();
}

export function parseClaude(json: unknown): Chat[] {
	if (!Array.isArray(json)) throw new Error('conversations.json should hold a list of conversations');
	const chats: Chat[] = [];
	for (const c of json) {
		if (!isObj(c) || !Array.isArray(c.chat_messages)) continue;
		const messages: Message[] = [];
		for (const m of branchOf(c.chat_messages.filter(isObj))) {
			const role = m.sender === 'human' ? 'user' : m.sender === 'assistant' ? 'assistant' : null;
			const text = textOf(m);
			if (!role || !text) continue;
			const time = ms(m.created_at);
			messages.push({ role, text, ...(time !== undefined ? { time } : {}) });
		}
		if (!messages.length) continue;
		const created = ms(c.created_at) ?? messages[0].time ?? 0;
		const updated = ms(c.updated_at) ?? created;
		chats.push({
			id: `claude:${typeof c.uuid === 'string' ? c.uuid : `${created}-${messages[0].text.slice(0, 32)}`}`,
			source: 'claude',
			title: typeof c.name === 'string' && c.name.trim() ? c.name.trim() : messages[0].text.slice(0, 60),
			created,
			updated,
			messages
		});
	}
	return chats;
}

// Both services name the file conversations.json; tell them apart by shape.
export function isClaudeExport(json: unknown): boolean {
	return Array.isArray(json) && json.some((c) => isObj(c) && Array.isArray(c.chat_messages));
}
