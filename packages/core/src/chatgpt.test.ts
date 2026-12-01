import { describe, expect, it } from 'vitest';
import { parseChatGPT } from './index.ts';

const node = (id: string, parent: string | null, children: string[], role: string | null, parts: unknown[] = [], extra = {}) => ({
	id,
	parent,
	children,
	message: role ? { author: { role }, create_time: 1_700_000_000, content: { content_type: 'text', parts }, ...extra } : null
});

const convo = {
	title: 'Supabase login bug',
	conversation_id: 'abc',
	create_time: 1_700_000_000,
	update_time: 1_700_000_500,
	current_node: 'a2',
	mapping: {
		root: node('root', null, ['sys'], null),
		sys: node('sys', 'root', ['u1'], 'system', ['You are helpful'], { metadata: { is_visually_hidden_from_conversation: true } }),
		u1: node('u1', 'sys', ['a1old', 'u1b'], 'user', ['Why do users get logged out?']),
		a1old: node('a1old', 'u1', [], 'assistant', ['Old answer from the abandoned branch']),
		u1b: node('u1b', 'u1', ['a2'], 'user', ['On Vercel only', { asset_pointer: 'file-service://img' }]),
		a2: node('a2', 'u1b', [], 'assistant', ['Refresh the session in middleware.ts'])
	}
};

describe('parseChatGPT', () => {
	it('reads the branch the user last saw, in order, without hidden or image parts', () => {
		const [chat] = parseChatGPT([convo]);
		expect(chat.id).toBe('chatgpt:abc');
		expect(chat.title).toBe('Supabase login bug');
		expect(chat.created).toBe(1_700_000_000_000);
		expect(chat.messages.map((m) => [m.role, m.text])).toEqual([
			['user', 'Why do users get logged out?'],
			['user', 'On Vercel only'],
			['assistant', 'Refresh the session in middleware.ts']
		]);
	});

	it('falls back to the last child when current_node is missing', () => {
		const [chat] = parseChatGPT([{ ...convo, current_node: undefined }]);
		expect(chat.messages.at(-1)?.text).toBe('Refresh the session in middleware.ts');
	});

	it('skips malformed conversations and empty ones, and survives a cycle', () => {
		const cyclic = { title: 'loop', id: 'x', current_node: 'p', mapping: { p: { parent: 'q', message: null }, q: { parent: 'p', message: null } } };
		expect(parseChatGPT([null, 'nope', { title: 'no mapping' }, cyclic, convo])).toHaveLength(1);
	});

	it('uses the first message as the title when the title is blank', () => {
		const [chat] = parseChatGPT([{ ...convo, title: '  ' }]);
		expect(chat.title).toBe('Why do users get logged out?');
	});

	it('rejects a file that is not a list', () => {
		expect(() => parseChatGPT({})).toThrow(/list of conversations/);
	});
});
