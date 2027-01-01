import styles from './CareTopic.module.css';

export type CareTopicProps = {
  title: string;
  /** The short answer, before the explanation. */
  label?: string;
  text: string;
};

/** One subject inside a Care card: heading, the answer in a few words, then the why and how. */
export function CareTopic({ title, label, text }: CareTopicProps) {
  return (
    <div className={styles.topic}>
      <h4 className={styles.title}>{title}</h4>
      {label && <p className={styles.label}>{label}</p>}
      <p className={styles.text}>{text}</p>
    </div>
  );
}
