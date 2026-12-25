import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import { NavButton } from '../../../components';
import { columnLabel, formatDeadline, priorityLabel, TaskTicket } from './types';

import s from './task-board.module.css';

type Props = {
  ticket: TaskTicket,
  onClose: () => void,
};

export function TaskDetailsModal(props: Props): JSX.Element {
  const { ticket } = props;

  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={s.darkBG} onClick={props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='task-details-title'>
        <div className={s.modalHeader}>
          <h5 className={s.heading} id='task-details-title'>{ticket.title}</h5>
        </div>
        <button type='button' className={s.closeBtn} onClick={props.onClose} aria-label='Закрыть'>
          <RiCloseLine />
        </button>
        <div className={s.modalContent}>
          <div className={s.detailGrid}>
            <div className={s.metaLabel}>Создатель</div>
            <div>{ticket.creator}</div>
            <div className={s.metaLabel}>Исполнитель</div>
            <div>{ticket.assignee || 'Не назначен'}</div>
            <div className={s.metaLabel}>Название</div>
            <div>{ticket.title}</div>
            <div className={s.metaLabel}>Статус</div>
            <div>{columnLabel(ticket.status)}</div>
            <div className={s.metaLabel}>Важность</div>
            <div>{priorityLabel(ticket.priority)}</div>
            <div className={s.metaLabel}>Крайний срок</div>
            <div>{formatDeadline(ticket.deadline)}</div>
            <div className={s.metaLabel}>Статус менял</div>
            <div>{ticket.lastStatusChangedBy}</div>
          </div>
          <div>
            <div className={s.metaLabel}>Суть задачи</div>
            <div className={s.fullBody}>{ticket.body}</div>
          </div>
          {ticket.result && (
            <div>
              <div className={s.metaLabel}>ИТОГ</div>
              <div className={s.fullBody}>{ticket.result}</div>
            </div>
          )}
        </div>
        <div className={s.modalActions}>
          <NavButton text='Закрыть' onclick={props.onClose} />
        </div>
      </div>
    </>
  );
}
