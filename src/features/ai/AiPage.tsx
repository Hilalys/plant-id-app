import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '@/design-system/components/Icon';
import { IconButton } from '@/design-system/components/IconButton';
import { addMessage, answerQuestion, SUGGESTED_QUESTIONS, useChats } from '@/lib/assistant';
import { AiOrb } from './AiOrb';
import { AnswerView } from './AnswerView';
import { currentTime, newChatId } from './chatUtils';
import { HistorySheet } from './HistorySheet';
import styles from './AiPage.module.css';

export type AiPageProps = {
  /** How long "typing…" shows before an answer, in ms. */
  typingDelay?: number;
};

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

/**
 * AI Bot (`AI_chat`, `AI_chat_type`, `AI_history`). A demo: answers
 * come from the app's own care, toxicity, mushroom and leaf-problem notes on
 * the device, never from a server, and never call anything edible. Chats are
 * kept on this device and reopen from History (the menu button).
 */
export function AiPage({ typingDelay = 700 }: AiPageProps) {
  const chats = useChats();
  const [chatId, setChatId] = useState(newChatId);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [historyOpenedAt, setHistoryOpenedAt] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const chat = chats.find((item) => item.id === chatId);
  const messages = chat?.messages ?? [];

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, typing]);

  function ask(question: string) {
    const text = question.trim();
    if (!text || typing) return;
    const id = chatId;
    addMessage(id, { id: newChatId(), role: 'you', text, at: currentTime() });
    setDraft('');
    setTyping(true);
    timer.current = window.setTimeout(() => {
      addMessage(id, {
        id: newChatId(),
        role: 'bot',
        answer: answerQuestion(text),
        at: currentTime(),
      });
      setTyping(false);
    }, typingDelay);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) {
      inputRef.current?.focus();
      return;
    }
    ask(draft);
  }

  const started = messages.length > 0;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <IconButton
          icon="menu"
          iconSize="row"
          label="History"
          aria-haspopup="dialog"
          onClick={() => setHistoryOpenedAt(currentTime())}
        />
        <h1 className={styles.title}>AI Bot</h1>
        <span className={styles.headerSide} />
      </header>

      <AiOrb size={started ? 'sm' : 'lg'} busy={typing} />

      {!started && (
        <div className={styles.intro}>
          <p className={styles.prompt}>Stumbled upon something green or wild? Just Ask</p>
          <p className={styles.muted}>
            A demo: answers come from this app’s own plant notes, on your device. It’s not advice,
            and it never says anything is safe to eat.
          </p>
        </div>
      )}

      <div role="log" aria-label="Chat" className={styles.messages}>
        {messages.map((message) =>
          message.role === 'you' ? (
            <div key={message.id} className={styles.you}>
              <p className="visually-hidden">You said:</p>
              <p>{message.text}</p>
              <p className={styles.time}>{timeFormat.format(message.at)}</p>
            </div>
          ) : (
            <div key={message.id} className={styles.bot}>
              <p className="visually-hidden">AI Bot answered:</p>
              <AnswerView answer={message.answer} />
            </div>
          ),
        )}
        {typing && (
          <p className={styles.typing}>
            <span className={styles.dots} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            AI Bot is typing…
          </p>
        )}
        <div ref={endRef} />
      </div>

      <div className={styles.composer}>
        {!started && (
          <ul className={styles.suggestions} aria-label="Suggested questions">
            {SUGGESTED_QUESTIONS.map((question) => (
              <li key={question}>
                <button type="button" className={styles.suggestion} onClick={() => ask(question)}>
                  {question}
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className={styles.inputBar} onSubmit={submit}>
          <label htmlFor="ai-question" className="visually-hidden">
            Your question
          </label>
          <input
            id="ai-question"
            ref={inputRef}
            className={styles.input}
            placeholder="Type your question…"
            autoComplete="off"
            enterKeyHint="send"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" className={styles.send} aria-label="Send" disabled={typing}>
            <Icon name="send" size="row" />
          </button>
        </form>
      </div>

      <HistorySheet
        open={historyOpenedAt !== null}
        now={historyOpenedAt ?? 0}
        chats={chats}
        onClose={() => setHistoryOpenedAt(null)}
        onOpenChat={(id) => {
          setChatId(id);
          setHistoryOpenedAt(null);
        }}
        onNewChat={() => {
          setChatId(newChatId());
          setHistoryOpenedAt(null);
          inputRef.current?.focus();
        }}
      />
    </div>
  );
}
