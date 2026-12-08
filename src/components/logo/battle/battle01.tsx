import React from 'react';

import circle_02 from '../../../assets/circle_02.svg';

import s from './battle.module.css';

export function Battle01(): JSX.Element {
  return (
    <div className={s.battle__clear}>
      <img src={circle_02} alt='circle_02' className={s.circle_02} />
    </div>
  )
}