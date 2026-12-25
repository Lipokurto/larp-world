import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import s from './task-board.module.css';

type Props = {
  saving: boolean,
  onClose: () => void,
  onSubmit: (result: string) => void,
};

export function TaskResultModal(props: Props): JSX.Element {
  const [result, setResult] = React.useState<string>('');
  const [error, setError] = React.useState<string>('');

  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  const handleSubmit = React.useCallback(() => {
    const nextResult = result.trim();

    if (!nextResult) {
      setError('Коротко опишите итоги выполнения задачи.');
      return;
    }

    props.onSubmit(nextResult);
  }, [props, result]);

  return (
    <>
      <div className={s.darkBG} onClick={props.saving ? undefined : props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='task-result-title'>
        <div className={s.modalHeader}>
          <h5 className={s.heading} id='task-result-title'>Итог</h5>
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
          <label className={s.field}>
            Коротко опишите итоги выполнения задачи
            <textarea
              className={`${s.input} ${s.textarea} ${s.resultText}`}
              value={result}
              rows={10}
              onChange={(event) => {
                setResult(event.target.value);
                setError('');
              }}
            />
          </label>
          {error && <div className={s.error}>{error}</div>}
        </div>
        <div className={s.modalActions}>
          <button
            type='button'
            className={s.actionButton}
            onClick={handleSubmit}
            disabled={props.saving}
          >
            Сохранить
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
