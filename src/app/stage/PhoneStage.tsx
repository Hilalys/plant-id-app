import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { NavigationBar } from './NavigationBar';
import { pressPhoneButton } from './phoneButtons';
import { phoneAddress, phoneFrameProps } from './phoneFrame';
import { usePhoneScale } from './usePhoneScale';
import styles from './PhoneStage.module.css';

/** The page on bigger screens: a phone running the app, over blurred ferns. */
export function PhoneStage() {
  const frame = useRef<HTMLIFrameElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const scale = usePhoneScale(space, phone);
  const [src] = useState(() => phoneAddress(window.location));

  // An address typed or pasted into this tab opens that screen in the phone.
  useEffect(() => {
    const follow = () => {
      const app = frame.current?.contentWindow;
      if (app) app.location.hash = window.location.hash;
    };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  return (
    <div className={styles.stage}>
      <div ref={space} className={styles.space}>
        <div
          ref={phone}
          className={styles.phone}
          style={{ '--phone-scale': scale } as CSSProperties}
        >
          <iframe
            ref={frame}
            className={styles.screen}
            src={src}
            title="Plant ID app"
            allow="camera; web-share; clipboard-write"
            {...phoneFrameProps}
          />
          <span className={styles.island} aria-hidden="true" />
          <NavigationBar
            onBack={() => pressPhoneButton(frame.current?.contentWindow, 'back')}
            onHome={() => pressPhoneButton(frame.current?.contentWindow, 'home')}
          />
        </div>
      </div>
    </div>
  );
}
