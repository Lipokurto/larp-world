import React from 'react';
import closeButtonImg from '../../assets/background/modal_close_button.png';

import s from './modal-close-button.module.css';

type Props = {
  text: string,
  onclick: () => void,
}

export function ModalCloseButton({ text, onclick }: Props): JSX.Element {
  return (
      <button className={s.container} onClick={onclick}>
        <span>{text}</span>
        <img className={s.closeButtonImg} src={closeButtonImg} width={150} />
      </button>
  )
}