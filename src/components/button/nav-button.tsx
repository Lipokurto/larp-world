import React from 'react';

import navButtonImg from '../../assets/background/nav_button.png';

import s from './nav-button.module.css';

type Props = {
  text: string,
  onclick: () => void,
}

export function NavButton({ text, onclick }: Props): JSX.Element {
  return (
    <button className={s.container} onClick={onclick}>
      <span className={s.label}>{text}</span>
      <img src={navButtonImg} className={s.navImg} width={350} />
    </button>
  )
}