import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import { careTools } from './careTools';
import styles from './CareTools.module.css';

/** The three Care tools cards on Home and in the Garden: icon top right, name bottom left. */
export function CareTools({ headingId }: { headingId: string }) {
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        Care tools
      </h2>
      <ul className={styles.tools}>
        {careTools.map((tool) => (
          <li key={tool.to}>
            <Link
              to={tool.to}
              className={styles.tool}
              style={{ '--nudge': tool.nudge ?? 0 } as CSSProperties}
            >
              <Icon name={tool.icon} size="tool" className={styles.icon} />
              <span>{tool.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
