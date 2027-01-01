import { Link } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import type { Answer } from '@/lib/assistant';
import styles from './AiPage.module.css';

/** One bot answer: text, short lists with a title, warnings with an icon, and links. */
export function AnswerView({ answer }: { answer: Answer }) {
  return (
    <div className={styles.answer}>
      {answer.blocks.map((block, index) => {
        if (block.kind === 'text') return <p key={index}>{block.text}</p>;
        if (block.kind === 'warning') {
          return (
            <p key={index} className={styles.warning}>
              <Icon name="warning" size="sm" />
              <span>
                <strong>Warning: </strong>
                {block.text}
              </span>
            </p>
          );
        }
        return (
          <div key={index}>
            <p className={styles.listTitle}>{block.title}:</p>
            <ul className={styles.bullets}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        );
      })}
      {answer.links.length > 0 && (
        <ul className={styles.links}>
          {answer.links.map((link) => (
            <li key={link.to}>
              <Link to={link.to}>{link.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
