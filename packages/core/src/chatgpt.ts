import type { Chat, Message } from './index.ts';

// ChatGPT export: conversations.json is an array of conversations. Each holds a `mapping` of nodes
// (a tree, because edited prompts branch) and `current_node`, the leaf of the branch the user last saw.
// The file comes from the user, so every field is checked; a malformed conversation is skipped, not fatal.

type Node = {
	parent?: string | null;
	children?: string[];
	message?: {
		author?: { role?: string };
		create_time?: number | null;
		content?: { content_type?: string; parts?: unknown[] };
		metadata?: { is_visually_hidden_from_conversation?: boolean };
	} | null;
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

function messageOf(node: Node | undefined): Message | null {
	const m = node?.message;
	if (!m || m.metadata?.is_visually_hidden_from_conversation) return null;
	const role = m.author?.role;
	if (role !== 'user' && role !== 'assistant') return null;
	const parts = Array.isArray(m.content?.parts) ? m.content!.parts! : [];
	const text = parts.filter((p): p is string => typeof p === 'string').join('\n').trim();
	if (!text) return null;
	return { role, text, ...(typeof m.create_time === 'number' ? { time: m.create_time * 1000 } : {}) };
}

// The leaf to read back from: current_node, else follow the last child from the root.
function leafOf(mapping: Record<string, Node>, current: unknown): string | undefined {
	if (typeof current === 'string' && mapping[current]) return current;
	let id = Object.keys(mapping).find((k) => !mapping[k].parent);
	for (let guard = 0; id && guard < 100_000; guard++) {
		const kids = mapping[id].children ?? [];
		if (!kids.length || !mapping[kids[kids.length - 1]]) return id;
		id = kids[kids.length - 1];
	}
	return id;
}

export function parseChatGPT(json: unknown): Chat[] {
	if (!Array.isArray(json)) throw new Error('conversations.json should hold a list of conversations');
	const chats: Chat[] = [];
	for (const c of json) {
		if (!isObj(c) || !isObj(c.mapping)) continue;
		const mapping = c.mapping as Record<string, Node>;
		const messages: Message[] = [];
		const seen = new Set<string>();
		for (let id = leafOf(mapping, c.current_node); id && mapping[id] && !seen.has(id); id = mapping[id].parent ?? undefined) {
			seen.add(id); // a cycle in a broken file must not loop forever
			const msg = messageOf(mapping[id]);
			if (msg) messages.push(msg);
		}
		if (!messages.length) continue;
		messages.reverse();
		const rawId = typeof c.conversation_id === 'string' ? c.conversation_id : typeof c.id === 'string' ? c.id : null;
		const created = typeof c.create_time === 'number' ? c.create_time * 1000 : messages[0].time ?? 0;
		const updated = typeof c.update_time === 'number' ? c.update_time * 1000 : created;
		chats.push({
			id: `chatgpt:${rawId ?? `${created}-${messages[0].text.slice(0, 32)}`}`,
			source: 'chatgpt',
			title: typeof c.title === 'string' && c.title.trim() ? c.title.trim() : messages[0].text.slice(0, 60),
			created,
			updated,
			messages
		});
	}
	return chats;
}
