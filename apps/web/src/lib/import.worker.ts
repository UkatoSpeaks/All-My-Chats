import JSZip from 'jszip';
import { isClaudeExport, isGeminiExport, parseChatGPT, parseClaude, parseGemini, type Chat } from '@allmychats/core';

// Runs off the main thread so a large export never freezes the page.
// Accepts ChatGPT, Claude or Gemini (Takeout) export zips, or the JSON files from inside them, several at once
// (Claude splits big exports into conversations-000.zip, -001.zip, …).

export type ImportReply = { ok: true; chats: Chat[] } | { ok: false; error: string; links?: string[] };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

// Claude's export email now links a manifest listing one zip per category; only the conversations zips hold chats.
class ManifestError extends Error {
	constructor(public links: string[]) {
		super('This is Claude’s list of download links, not your chats. Download the conversations zip below, then drop it here.');
	}
}

function parseText(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch (err) {
		// shortcut: JSON Lines fallback in case an export ships one record per line; drop if never seen in the wild.
		const lines = text.split('\n').filter((l) => l.trim());
		if (lines.length < 2) throw err;
		return lines.map((l) => JSON.parse(l));
	}
}

async function readJson(file: File): Promise<unknown[]> {
	if (file.name.toLowerCase().endsWith('.json')) return [parseText(await file.text())];
	const zip = await JSZip.loadAsync(file);
	const files = Object.values(zip.files).filter((f) => !f.dir);
	// conversations.json, conversations-000.json, or conversations/<id>.json
	let entries = files.filter((f) => /(^|\/)conversations[^/]*(\/[^/]+)?\.json$/i.test(f.name));
	// A Takeout zip can hold My Activity for many Google products; prefer the Gemini (formerly Bard) one.
	if (!entries.length) {
		const gemini = files.find((f) => /(gemini|bard)[^/]*\/MyActivity\.json$/i.test(f.name)) ?? files.find((f) => /(^|\/)MyActivity\.json$/i.test(f.name));
		if (gemini) entries = [gemini];
	}
	if (entries.length) return Promise.all(entries.map(async (f) => parseText(await f.async('string'))));
	if (files.some((f) => /MyActivity\.html$/i.test(f.name)))
		throw new Error('This Takeout is in HTML. Export Gemini Apps again and set the format to JSON.');
	throw new Error(`No conversations in ${file.name}. Is it a ChatGPT, Claude or Gemini export?`);
}

function chatsOf(json: unknown): Chat[] {
	if (isObj(json) && Array.isArray(json.data_files)) {
		const links = json.data_files
			.filter((f) => isObj(f) && f.category === 'conversations' && typeof f.export_url === 'string')
			.map((f) => (f as { export_url: string }).export_url)
			.filter((u) => u.startsWith('https://claude.ai/')); // the file is user-supplied; never render other hrefs
		throw new ManifestError(links);
	}
	// One conversation per file (a folder of them) arrives as a single object.
	const list = Array.isArray(json) ? json : [json];
	const parse = isClaudeExport(list) ? parseClaude : isGeminiExport(list) ? parseGemini : parseChatGPT;
	return parse(list);
}

self.onmessage = async (e: MessageEvent<File[]>) => {
	let reply: ImportReply;
	try {
		const chats: Chat[] = [];
		for (const file of e.data) for (const json of await readJson(file)) chats.push(...chatsOf(json));
		reply = chats.length ? { ok: true, chats } : { ok: false, error: 'No chats found in this file.' };
	} catch (err) {
		reply = err instanceof ManifestError
			? { ok: false, error: err.message, links: err.links }
			: { ok: false, error: err instanceof Error ? err.message : 'This file could not be read.' };
	}
	self.postMessage(reply);
};
