import { Button } from '@/design-system/components/Button';
import { Sheet } from '@/design-system/components/Sheet';
import type { Chat } from '@/lib/assistant';
import { dayLabel } from './chatUtils';
import styles from './AiPage.module.css';

export type HistorySheetProps = {
  open: boolean;
  chats: readonly Chat[];
  onClose: () => void;
  onOpenChat: (id: string) => void;
  onNewChat: () => void;
  /** When the sheet was opened, for Today / Yesterday. */
  now: number;
};

/** `AI_history`: past chats by day; each opens again. Kept on this device. */
export function HistorySheet({
  open,
  chats,
  onClose,
  onOpenChat,
  onNewChat,
  now,
}: HistorySheetProps) {
  const groups = new Map<string, Chat[]>();
  for (const chat of chats) {
    const label = dayLabel(chat.startedAt, now);
    groups.set(label, [...(groups.get(label) ?? []), chat]);
  }
  return (
    <Sheet open={open} onClose={onClose} title="History">
      {chats.length === 0 && (
        <p className={styles.muted}>Your chats show up here, on this device.</p>
      )}
      {[...groups].map(([label, items]) => (
        <section key={label} className={styles.historyGroup} aria-label={label}>
          <h3 className={styles.historyDay}>{label}</h3>
          <ul className={styles.historyList}>
            {items.map((chat) => (
              <li key={chat.id}>
                <button
                  type="button"
                  className={styles.historyItem}
                  onClick={() => onOpenChat(chat.id)}
                >
                  {chat.title}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className={styles.sheetAction}>
        <Button variant="secondary" fullWidth icon="add" onClick={onNewChat}>
          New chat
        </Button>
      </div>
    </Sheet>
  );
}
