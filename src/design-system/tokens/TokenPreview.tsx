import { contrastRatio } from './contrast';
import { color, contrastRequirements, font } from './tokens';
import styles from './TokenPreview.module.css';

const typeSamples = [
  { name: 'H2 · 24 Medium', size: font.size.h2, weight: font.weight.medium },
  { name: 'H4 · 18 Medium', size: font.size.h4, weight: font.weight.medium },
  { name: 'H5 · 16 Medium', size: font.size.h5, weight: font.weight.medium },
  { name: 'Body · 16 Regular', size: font.size.body, weight: font.weight.regular },
  { name: 'Body small · 14 Regular', size: font.size.bodySmall, weight: font.weight.regular },
  { name: 'H7 · 12 Medium', size: font.size.h7, weight: font.weight.medium },
] as const;

/** Living reference for the tokens: every color pair shows its measured contrast. */
export function TokenPreview() {
  return (
    <>
      <section className={styles.section} aria-labelledby="colors-heading">
        <h2 id="colors-heading" className={styles.heading}>
          Color pairs
        </h2>
        <ul className={styles.pairs}>
          {contrastRequirements.map(({ fg, bg, min, use }) => {
            const ratio = contrastRatio(color[fg], color[bg]);
            return (
              <li key={`${fg}-${bg}`} className={styles.pair}>
                <span
                  className={styles.swatch}
                  style={{ color: color[fg], background: color[bg] }}
                  aria-hidden="true"
                >
                  {/* 3:1 pairs are for icons and borders, so they're shown as a shape, not text. */}
                  {min === 3 ? (
                    <span className={styles.shape} style={{ background: color[fg] }} />
                  ) : (
                    'Aa'
                  )}
                </span>
                <span className={styles.pairText}>
                  <span className={styles.pairUse}>{use}</span>
                  <span className={styles.pairMeta}>
                    {ratio.toFixed(2)}:1 · needs {min}:1
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="type-heading">
        <h2 id="type-heading" className={styles.heading}>
          Type scale
        </h2>
        <ul className={styles.typeList}>
          {typeSamples.map(({ name, size, weight }) => (
            <li key={name} style={{ fontSize: `${size / 16}rem`, fontWeight: weight }}>
              {name}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
