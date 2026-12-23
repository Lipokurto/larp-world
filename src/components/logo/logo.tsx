import React from 'react';

import circle02 from '../../assets/circle_02.svg';
import secondCircle from '../../assets/second_circle.svg';
import wordCircle from '../../assets/word_circle.svg';
import net from '../../assets/net.png';
import text from '../../assets/logo_text_2027.png';
import staticLogo from '../../assets/logo-2027.png';
import { useResize } from '../utils/use-resize';

import s from './logo.module.css';

const RING_SHIFT = {
  word: 28,
  mid: 46,
  outer: 68,
};

export function Logo(): JSX.Element {
  const { width } = useResize();
  const emblemRef = React.useRef<HTMLDivElement>(null);
  const compact = width < 600;

  React.useEffect(() => {
    if (compact) {
      return undefined;
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      return undefined;
    }

    let frame = 0;
    const handleMove = (event: MouseEvent) => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const emblem = emblemRef.current;
        if (!emblem) {
          return;
        }

        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        emblem.style.setProperty('--shift-x', x.toFixed(3));
        emblem.style.setProperty('--shift-y', y.toFixed(3));
      });
    };

    window.addEventListener('mousemove', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [compact]);

  if (compact) {
    return (
      <div className={s.logo}>
        <img className={s.staticLogo} src={staticLogo} alt="Темные века. Нити судьбы" />
      </div>
    );
  }

  const ringStyle = (factor: number): React.CSSProperties => ({
    transform: `translate(calc(-50% + var(--shift-x, 0) * ${factor}px), calc(-50% + var(--shift-y, 0) * ${factor}px))`,
  });

  return (
    <div className={s.logo}>
      <div className={s.emblem} ref={emblemRef}>
        <div className={s.glow} />
        <img className={s.moth} src={net} alt="" />
        <div className={`${s.ringLayer} ${s.wordLayer}`} style={ringStyle(RING_SHIFT.word)}>
          <img className={s.wordRing} src={wordCircle} alt="" />
        </div>
        <div className={`${s.ringLayer} ${s.midLayer}`} style={ringStyle(RING_SHIFT.mid)}>
          <img className={s.midRing} src={secondCircle} alt="" />
        </div>
        <div className={`${s.ringLayer} ${s.outerLayer}`} style={ringStyle(RING_SHIFT.outer)}>
          <img className={s.outerRing} src={circle02} alt="" />
        </div>
      </div>
      <img className={s.titles} src={text} alt="Темные века. Нити судьбы" />
    </div>
  )
}
