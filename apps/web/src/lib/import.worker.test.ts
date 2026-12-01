import { expect, it } from 'vitest';
import JSZip from 'jszip';
import type { ImportReply } from './import.worker';

const replies: ImportReply[] = [];
(globalThis as any).self = { postMessage: (r: ImportReply) => replies.push(r) };
await import('./import.worker');
const send = async (files: File[]) => {
	await (globalThis as any).self.onmessage({ data: files });
	return replies.pop()!;
};
const claude = (id: string) => ({ uuid: id, name: 'n' + id, chat_messages: [{ uuid: 'm', sender: 'human', text: 'hi ' + id }] });
const zipOf = async (name: string, files: Record<string, unknown>) => {
	const z = new JSZip();
	for (const [k, v] of Object.entries(files)) z.file(k, JSON.stringify(v));
	return new File([await z.generateAsync({ type: 'uint8array' })], name);
};

it('turns a Claude manifest into the conversations download link only, and only claude.ai links', async () => {
	const manifest = {
		data_files: [
			{ category: 'memories', export_url: 'https://claude.ai/export/x/download/1' },
			{ category: 'conversations', export_url: 'https://claude.ai/export/x/download/2' },
			{ category: 'conversations', export_url: 'javascript:alert(1)' }
		]
	};
	const r = await send([new File([JSON.stringify(manifest)], 'manifest.json')]);
	expect(r).toMatchObject({ ok: false, links: ['https://claude.ai/export/x/download/2'] });
});

it('merges several part zips and one-conversation-per-file folders', async () => {
	const a = await zipOf('conversations-000.zip', { 'conversations-000.json': [claude('a')] });
	const b = await zipOf('conversations-001.zip', { 'conversations/b.json': claude('b'), 'conversations/c.json': claude('c') });
	const r = await send([a, b]);
	expect(r.ok && r.chats.map((c) => c.id)).toEqual(['claude:a', 'claude:b', 'claude:c']);
});

it('still reads the old single conversations.json zip', async () => {
	const r = await send([await zipOf('data.zip', { 'conversations.json': [claude('x')] })]);
	expect(r.ok && r.chats).toHaveLength(1);
});

it('says so when a zip has no chats', async () => {
	const r = await send([await zipOf('memories-000.zip', { 'memories.json': {} })]);
	expect(r).toMatchObject({ ok: false, error: expect.stringMatching(/No conversations in memories-000.zip/) });
});
