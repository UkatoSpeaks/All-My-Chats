import JSZip from 'jszip';
import { isClaudeExport, parseChatGPT, parseClaude, type Chat } from '@allmychats/core';

// Runs off the main thread so a large export never freezes the page.
// Accepts a ChatGPT or Claude export zip, or its conversations.json on its own.

export type ImportReply = { ok: true; chats: Chat[] } | { ok: false; error: string };

async function readConversations(file: File): Promise<string> {
	if (file.name.toLowerCase().endsWith('.json')) return file.text();
	const zip = await JSZip.loadAsync(file);
	const entry = Object.values(zip.files).find((f) => !f.dir && /(^|\/)conversations\.json$/i.test(f.name));
	if (!entry) throw new Error('No conversations.json in this zip. Is it a ChatGPT or Claude export?');
	return entry.async('string');
}

self.onmessage = async (e: MessageEvent<File>) => {
	let reply: ImportReply;
	try {
		const json = JSON.parse(await readConversations(e.data));
		reply = { ok: true, chats: isClaudeExport(json) ? parseClaude(json) : parseChatGPT(json) };
	} catch (err) {
		reply = { ok: false, error: err instanceof Error ? err.message : 'This file could not be read.' };
	}
	self.postMessage(reply);
};
