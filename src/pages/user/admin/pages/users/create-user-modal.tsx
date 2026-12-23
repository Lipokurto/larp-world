import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import { UserCreate } from './user-create';

import s from './create-char-modal/create-char-modal.module.css';

type Props = {
  onClose: () => void,
  onCreated: () => void,
}

export function CreateUserModal(props: Props): JSX.Element {
  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={s.darkBG} onClick={props.onClose} />
      <div className={s.modal}>
        <button type='button' className={s.closeBtn} onClick={props.onClose} aria-label='Закрыть'>
          <RiCloseLine />
        </button>
        <div className={s.modalContent} style={{ height: 'auto', paddingTop: 28 }}>
          <UserCreate onCreated={() => {
            props.onCreated();
            props.onClose();
          }} />
        </div>
      </div>
    </>
  );
}
