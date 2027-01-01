import { createLocalStore, isRecord } from '@/lib/localStore';
import type { Answer } from './answer';

/** One message in an AI Bot chat. The bot's answer is kept as blocks, so it renders the same later. */
export type ChatMessage =
  | { readonly id: string; readonly role: 'you'; readonly text: string; readonly at: number }
  | { readonly id: string; readonly role: 'bot'; readonly answer: Answer; readonly at: number };

export interface Chat {
  readonly id: string;
  /** The first question, shown in History. */
  readonly title: string;
  readonly startedAt: number;
  readonly messages: readonly ChatMessage[];
}

/** History keeps the newest chats only, so it never fills the device. */
export const CHAT_LIMIT = 20;

function parseChats(raw: unknown): Chat[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((chat): Chat[] => {
    if (!isRecord(chat) || typeof chat.id !== 'string' || typeof chat.title !== 'string') return [];
    if (typeof chat.startedAt !== 'number' || !Array.isArray(chat.messages)) return [];
    const messages = chat.messages.filter(
      (message): message is ChatMessage =>
        isRecord(message) &&
        typeof message.id === 'string' &&
        typeof message.at === 'number' &&
        ((message.role === 'you' && typeof message.text === 'string') ||
          (message.role === 'bot' &&
            isRecord(message.answer) &&
            Array.isArray(message.answer.blocks))),
    );
    return [{ id: chat.id, title: chat.title, startedAt: chat.startedAt, messages }];
  });
}

const store = createLocalStore<Chat[]>('plant-id:chats', parseChats, []);

/** React hook: saved chats, newest first. */
export const useChats = store.use;
export const getChats = store.get;

/** Adds a message to a chat, starting the chat with this message if it's new. */
export function addMessage(chatId: string, message: ChatMessage): void {
  store.update((chats) => {
    const existing = chats.find((chat) => chat.id === chatId);
    const chat: Chat = existing
      ? { ...existing, messages: [...existing.messages, message] }
      : {
          id: chatId,
          title: message.role === 'you' ? message.text.slice(0, 60) : 'Chat',
          startedAt: message.at,
          messages: [message],
        };
    return [chat, ...chats.filter((other) => other.id !== chatId)].slice(0, CHAT_LIMIT);
  });
}

export function clearChats(): void {
  store.reset();
}
