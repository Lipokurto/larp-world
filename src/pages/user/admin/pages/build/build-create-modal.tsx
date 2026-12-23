import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import { BuildCreate } from './build-create';

import modalStyles from '../users/create-char-modal/create-char-modal.module.css';

type Props = {
  onClose: () => void,
  onCreated: () => void,
}

export function BuildCreateModal(props: Props): JSX.Element {
  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={modalStyles.darkBG} onClick={props.onClose} />
      <div className={modalStyles.modal}>
        <button type='button' className={modalStyles.closeBtn} onClick={props.onClose} aria-label='Закрыть'>
          <RiCloseLine />
        </button>
        <div className={modalStyles.modalContent} style={{ height: 'auto', paddingTop: 28 }}>
          <BuildCreate onCreated={() => {
            props.onCreated();
            props.onClose();
          }} />
        </div>
      </div>
    </>
  );
}
