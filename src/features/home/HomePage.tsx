import { Link } from 'react-router-dom';
import { Avatar } from '@/design-system/components/Avatar';
import { Icon } from '@/design-system/components/Icon';
import { ListRow } from '@/design-system/components/ListRow';
import { tipForDate } from '@/data/dailyTips';
import { DueReminders } from '@/features/reminders/DueReminders';
import { ReminderBell } from '@/features/reminders/ReminderBell';
import { profilePhotoSrc, useAccount } from '@/lib/account';
import { greetingFor } from '@/lib/greeting';
import { figmaImage } from '@/lib/images';
import { usePreferences } from '@/lib/preferences';
import { CareTools } from './CareTools';
import { SampleWeather } from './SampleWeather';
import styles from './HomePage.module.css';

export type HomePageProps = {
  /** For tests; defaults to the device clock. */
  now?: Date;
};

/**
 * Home (`421:44089`): greeting with the reminders bell and profile, search
 * entry, daily tip with the Join the Community card, care tools and the
 * categories card, plus any reminders that are due unless notifications
 * are off in Settings. Hilal's images on the tip and categories cards.
 * The weather line is a sample, as in the frame: real weather would need a server.
 */
export function HomePage({ now = new Date() }: HomePageProps) {
  const account = useAccount();
  const { notifications } = usePreferences();

  return (
    <div className={styles.home}>
      <div className={styles.top}>
        {/* Screen readers hear "Home: Good Morning", so the page is named like the others. */}
        <div className={styles.welcome}>
          <h1 className={styles.greeting}>
            <span className="visually-hidden">Home:</span> {greetingFor(now)}
          </h1>
          <SampleWeather />
        </div>
        <ReminderBell className={styles.topLink} />
        <Link
          to="/settings"
          className={styles.topLink}
          aria-label={account ? `Profile and settings, ${account.name}` : 'Profile and settings'}
        >
          {account ? (
            <Avatar name={account.name} photo={profilePhotoSrc(account)} size="home" />
          ) : (
            <Icon name="user" size="lg" />
          )}
        </Link>
      </div>

      <Link to="/search" className={styles.search}>
        <Icon name="search" size="field" className={styles.searchIcon} />
        <span>Search for plants and more</span>
      </Link>

      {notifications && <DueReminders />}

      <div className={styles.tipGroup}>
        <section className={styles.tip} aria-labelledby="tip-heading">
          {/* Hilal's dark leaf photo; white text on it measures at least 6.3:1. */}
          <img
            src={figmaImage('home/daily-tips')}
            alt=""
            className={styles.tipPhoto}
            decoding="async"
          />
          <h2 id="tip-heading" className={styles.tipLabel}>
            Daily Tips
          </h2>
          <p className={styles.tipText}>{tipForDate(now)}</p>
        </section>

        {/* Join the Community, attached under the tip as in the frame. */}
        <Link to="/hub" className={styles.community}>
          <span className={styles.communityText}>
            <span className={styles.communityTitle}>Join the Community</span>
            <span className={styles.communityBody}>
              Like our daily tips? Become part of the community for more!
            </span>
          </span>
          <Icon name="open" size="tool" className={styles.communityIcon} />
        </Link>
      </div>

      <CareTools headingId="tools-heading" />

      <ListRow
        to="/categories"
        title="Plant & Mushroom Categories"
        imageSrc={figmaImage('home/categories-card')}
        size="large"
      />
    </div>
  );
}
