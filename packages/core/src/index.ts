export type Source = 'chatgpt' | 'claude' | 'gemini';

export interface Message {
	role: 'user' | 'assistant';
	text: string;
	time?: number; // ms since epoch
}

export interface Chat {
	id: string; // `${source}:${original id}`, stable across re-imports
	source: Source;
	title: string;
	created: number; // ms since epoch
	updated: number;
	messages: Message[];
}

export { parseChatGPT } from './chatgpt.ts';
export { parseClaude, isClaudeExport } from './claude.ts';
export { parseGemini, isGeminiExport, htmlToText } from './gemini.ts';
