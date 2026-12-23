import React from 'react';

import circle02 from '../../assets/circle_02.svg';
import secondCircle from '../../assets/second_circle.svg';
import wordCircle from '../../assets/word_circle.svg';
import net from '../../assets/net.png';
import text from '../../assets/logo_text_2027.png';

import s from './logo.module.css';

const RING_SHIFT = {
  word: 12,
  mid: 20,
  outer: 28,
};

export function Logo(): JSX.Element {
  const [shift, setShift] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      return undefined;
    }

    const handleMove = (event: MouseEvent) => {
      setShift({
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (event.clientY / window.innerHeight - 0.5) * 2,
      });
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const ringStyle = (factor: number): React.CSSProperties => ({
    transform: `translate(calc(-50% + ${shift.x * factor}px), calc(-50% + ${shift.y * factor}px))`,
  });

  return (
    <div className={s.logo}>
      <div className={s.emblem}>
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
