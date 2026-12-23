import circle02 from '../../assets/circle_02.svg';
import secondCircle from '../../assets/second_circle.svg';
import wordCircle from '../../assets/word_circle.svg';
import net from '../../assets/net.png';

import s from './logo.module.css';

export function Logo(): JSX.Element {
  return (
    <div className={s.logo}>
      <div className={s.emblem}>
        <img className={s.outerRing} src={circle02} alt="" />
        <img className={s.midRing} src={secondCircle} alt="" />
        <div className={s.glow} />
        <img className={s.wordRing} src={wordCircle} alt="" />
        <img className={s.moth} src={net} alt="" />
      </div>
      <div className={s.titles}>
        <div className={s.kicker}>Полигонная ролевая игра</div>
        <div className={s.series}>Тёмные века</div>
        <div className={s.event}>Нити судьбы</div>
      </div>
    </div>
  )
}
