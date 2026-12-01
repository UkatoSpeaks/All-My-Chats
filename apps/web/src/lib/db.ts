import Dexie, { type EntityTable } from 'dexie';
import type { Chat } from '@allmychats/core';

// Chats live only in this browser (IndexedDB). Nothing is sent anywhere.
export const db = new Dexie('allmychats') as Dexie & { chats: EntityTable<Chat, 'id'> };
db.version(1).stores({ chats: 'id, source, updated' });

// Re-importing a newer export replaces chats with the same id, so nothing is duplicated.
export async function saveChats(chats: Chat[]): Promise<number> {
	await db.chats.bulkPut(chats);
	return chats.length;
}
