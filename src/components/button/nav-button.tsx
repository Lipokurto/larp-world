import React from 'react';

import s from './nav-button.module.css';

type Props = {
  text: string,
  onclick: () => void,
  caption?: string,
  active?: boolean,
}

export function NavButton({ text, onclick, caption, active }: Props): JSX.Element {
  return (
    <button
      className={`${s.container} ${active ? s.active : ''}`}
      onClick={onclick}
    >
      <span className={s.label}>{text}</span>
      {caption && <span className={s.caption}>{caption}</span>}
    </button>
  )
}
