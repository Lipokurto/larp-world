import React from 'react';
import toast from 'react-hot-toast';

import { api } from '../../api/request';
import { cabinetDelete } from '../../api/user';

import s from './cabinet-delete.module.css';

type Props = {
  vkId: string,
  pending: boolean,
  onPending: () => void,
};

export function CabinetDelete(props: Props): JSX.Element {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const submitDelete = async () => {
    try {
      setSaving(true);
      await api.post(cabinetDelete, { vk_id: props.vkId });
      setConfirmOpen(false);
      props.onPending();
    } catch (error) {
      toast.error('Не удалось отправить заявку на удаление');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className={s.footer}>
        <button
          type='button'
          className={s.linkButton}
          onClick={() => setConfirmOpen(true)}
          disabled={props.pending}
        >
          Удалить личный кабинет
        </button>
      </div>

      {confirmOpen && (
        <>
          <div className={s.darkBG} onClick={saving ? undefined : () => setConfirmOpen(false)} />
          <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='cabinet-delete-title'>
            <p className={s.question} id='cabinet-delete-title'>
              Вы уверены что хотите удалить личный кабинет?
            </p>
            <p className={s.warning}>
              Все достижения и история ваших персонажей будет потеряна НАВСЕГДА
            </p>
            <div className={s.actions}>
              <button type='button' className={s.actionButton} onClick={submitDelete} disabled={saving}>
                Подтверждаю
              </button>
              <button
                type='button'
                className={s.actionButton}
                onClick={() => setConfirmOpen(false)}
                disabled={saving}
              >
                Отмена
              </button>
            </div>
          </div>
        </>
      )}

      {props.pending && (
        <div className={s.lock} role='status'>
          Ваш личный кабинет удаляется...
        </div>
      )}
    </>
  );
}
