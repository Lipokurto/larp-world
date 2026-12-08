import React from 'react';

import wordCircle from '../../../assets/word_circle.svg';
import net from '../../../assets/net.png';

import s from './eclipse.module.css';

export function Eclipse(): JSX.Element {
  return (
    <div className={s.mark__container}>
      <div className={s.circle}>
        <img src={wordCircle} alt='wordCircle' height={450} className={s.word_circle}/>
        <img src={net} alt='net' height={350} className={s.net} />
      </div>
    </div>
  )
}