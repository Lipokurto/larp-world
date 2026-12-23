import circle02 from '../../assets/circle_02.svg';
import secondCircle from '../../assets/second_circle.svg';
import wordCircle from '../../assets/word_circle.svg';
import net from '../../assets/net.png';
import text from '../../assets/logo_text_2027.png';
import staticLogo from '../../assets/logo-2027.png';

import s from './logo.module.css';

export function Logo(): JSX.Element {
  return (
    <div className={s.logo}>
      <div className={s.animated}>
        <div className={s.emblem}>
          <img className={s.outerRing} src={circle02} alt="" />
          <img className={s.midRing} src={secondCircle} alt="" />
          <div className={s.glow} />
          <img className={s.wordRing} src={wordCircle} alt="" />
          <img className={s.moth} src={net} alt="" />
        </div>
        <img className={s.titles} src={text} alt="Темные века. Нити судьбы" />
      </div>
      <img className={s.static} src={staticLogo} alt="Темные века. Нити судьбы" />
    </div>
  )
}
