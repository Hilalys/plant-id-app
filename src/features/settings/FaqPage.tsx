import { Icon } from '@/design-system/components/Icon';
import { SettingsSubpage } from './SettingsSubpage';
import styles from './SettingsPage.module.css';

const questions: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'How does Plant ID recognize a plant?',
    answer:
      'A small model on your phone compares the photo with the plants it learned. Nothing is uploaded. It shows how sure it is in words, and other close matches.',
  },
  {
    question: 'Can I trust the answer?',
    answer:
      'Treat it as a good first guess. The models are examples with measured accuracy (see the project README). Check with a local expert before anything that matters.',
  },
  {
    question: 'Can I eat a plant or mushroom the app names?',
    answer:
      'No. Never eat, touch or give a pet any plant or mushroom based on this app. Some deadly mushrooms look ordinary. If someone may have eaten one, call poison control or emergency services right away.',
  },
  {
    question: 'Do I need an account?',
    answer:
      'No. Scanning, your Garden and reminders work without one. The account is a demo for the Hub, and it stays on this device.',
  },
  {
    question: 'Who sees my Hub posts?',
    answer:
      'Only you, on this device. The Hub is a demo with fictional people; posts, likes and comments are never sent anywhere.',
  },
  {
    question: 'How do I remove my data?',
    answer:
      'Settings › Delete Account removes the demo account and your Hub activity. Your browser’s “clear site data” removes everything else, including your Garden.',
  },
];

/** `FAQ`: short answers in our own words, as an accordion. */
export function FaqPage() {
  return (
    <SettingsSubpage title="FAQ">
      <ul className={styles.faq}>
        {questions.map((item) => (
          <li key={item.question}>
            <details>
              <summary>
                {item.question}
                <Icon name="chevron-down" />
              </summary>
              <p>{item.answer}</p>
            </details>
          </li>
        ))}
      </ul>
    </SettingsSubpage>
  );
}
