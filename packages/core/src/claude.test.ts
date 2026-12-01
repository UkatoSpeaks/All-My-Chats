import { describe, expect, it } from 'vitest';
import { isClaudeExport, parseClaude } from './index.ts';

const convo = {
	uuid: 'c1',
	name: 'Supabase login bug',
	created_at: '2024-05-01T10:00:00.000Z',
	updated_at: '2024-05-01T10:05:00.000Z',
	chat_messages: [
		{ uuid: 'm1', sender: 'human', text: 'Why do users get logged out?', created_at: '2024-05-01T10:00:00.000Z' },
		{
			uuid: 'm2',
			sender: 'assistant',
			text: 'ignored when content has text',
			content: [{ type: 'tool_use', name: 'search' }, { type: 'text', text: 'Refresh the session in middleware.ts' }],
			created_at: '2024-05-01T10:01:00.000Z'
		},
		{ uuid: 'm3', sender: 'human', text: '   ' }
	]
};

describe('parseClaude', () => {
	it('reads messages in order, prefers text blocks, drops empty ones', () => {
		const [chat] = parseClaude([convo]);
		expect(chat.id).toBe('claude:c1');
		expect(chat.source).toBe('claude');
		expect(chat.title).toBe('Supabase login bug');
		expect(chat.created).toBe(Date.parse('2024-05-01T10:00:00.000Z'));
		expect(chat.messages.map((m) => [m.role, m.text])).toEqual([
			['user', 'Why do users get logged out?'],
			['assistant', 'Refresh the session in middleware.ts']
		]);
	});

	it('keeps only the branch the last message belongs to', () => {
		const root = '00000000-0000-4000-8000-000000000000';
		const [chat] = parseClaude([
			{
				uuid: 'b',
				name: 'branched',
				chat_messages: [
					{ uuid: 'u1', parent_message_uuid: root, sender: 'human', text: 'Q' },
					{ uuid: 'a1', parent_message_uuid: 'u1', sender: 'assistant', text: 'old answer' },
					{ uuid: 'u2', parent_message_uuid: root, sender: 'human', text: 'Q edited' },
					{ uuid: 'a2', parent_message_uuid: 'u2', sender: 'assistant', text: 'new answer' }
				]
			}
		]);
		expect(chat.messages.map((m) => m.text)).toEqual(['Q edited', 'new answer']);
	});

	it('skips malformed and empty conversations, survives a cycle, titles from first message', () => {
		const cyclic = { uuid: 'x', chat_messages: [{ uuid: 'p', parent_message_uuid: 'q', sender: 'human', text: 'hi' }, { uuid: 'q', parent_message_uuid: 'p', sender: 'assistant', text: 'yo' }] };
		const chats = parseClaude([null, 'nope', { name: 'no messages' }, { uuid: 'e', chat_messages: [] }, cyclic, { ...convo, name: ' ' }]);
		expect(chats).toHaveLength(2);
		expect(chats[1].title).toBe('Why do users get logged out?');
	});

	it('rejects a file that is not a list', () => {
		expect(() => parseClaude({})).toThrow(/list of conversations/);
	});

	it('tells a Claude export from a ChatGPT one', () => {
		expect(isClaudeExport([convo])).toBe(true);
		expect(isClaudeExport([{ mapping: {} }])).toBe(false);
	});
});
