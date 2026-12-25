import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import s from './task-board.module.css';

type Props = {
  title: string,
  saving: boolean,
  onClose: () => void,
  onConfirm: () => void,
};

export function TaskDeleteModal(props: Props): JSX.Element {
  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={s.darkBG} onClick={props.saving ? undefined : props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='task-delete-title'>
        <div className={s.modalHeader}>
          <h5 className={s.heading} id='task-delete-title'>ВНИМАНИЕ!</h5>
        </div>
        <button
          type='button'
          className={s.closeBtn}
          onClick={props.onClose}
          aria-label='Закрыть'
          disabled={props.saving}
        >
          <RiCloseLine />
        </button>
        <div className={s.modalContent}>
          <p className={s.deleteQuestion}>
            Вы уверены что хотите удалить задачу ({props.title})?
          </p>
          <p className={s.deleteWarning}>Удаленную задачу нельзя будет вернуть</p>
        </div>
        <div className={s.modalActions}>
          <button
            type='button'
            className={s.actionButton}
            onClick={props.onConfirm}
            disabled={props.saving}
          >
            Да, удаляем
          </button>
          <button
            type='button'
            className={s.actionButton}
            onClick={props.onClose}
            disabled={props.saving}
          >
            Отмена
          </button>
        </div>
      </div>
    </>
  );
}
