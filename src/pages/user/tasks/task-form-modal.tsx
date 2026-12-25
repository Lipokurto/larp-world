import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import { NavButton } from '../../../components';
import { TaskDateField } from './task-date-field';
import {
  TASK_PRIORITIES,
  TASK_SEGMENTS,
  TaskDraft,
  TaskPriority,
  TaskSegment,
  TaskStaff,
  TaskTicket,
} from './types';

import s from './task-board.module.css';

type Props = {
  ticket?: TaskTicket,
  segment: TaskSegment,
  staff: TaskStaff[],
  onClose: () => void,
  onSubmit: (payload: TaskDraft) => void,
};

export function TaskFormModal(props: Props): JSX.Element {
  const isEdit = Boolean(props.ticket);
  const [segment, setSegment] = React.useState<TaskSegment>(props.ticket?.segment || props.segment);
  const [title, setTitle] = React.useState<string>(props.ticket?.title || '');
  const [assigneeVkId, setAssigneeVkId] = React.useState<string>(props.ticket?.assigneeVkId || '');
  const [priority, setPriority] = React.useState<TaskPriority>(props.ticket?.priority || 'NORMAL');
  const [deadline, setDeadline] = React.useState<string>(props.ticket?.deadline || '');
  const [body, setBody] = React.useState<string>(props.ticket?.body || '');
  const [error, setError] = React.useState<string>('');

  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  const handleSubmit = React.useCallback(() => {
    const nextTitle = title.trim();
    const nextBody = body.trim();

    if (!nextTitle || !nextBody) {
      setError('Укажите короткое название и суть задачи.');
      return;
    }

    if ((props.ticket?.status === 'IN_PROGRESS' || props.ticket?.status === 'DONE') && !assigneeVkId) {
      setError('В этой колонке у тикета должен быть исполнитель.');
      return;
    }

    props.onSubmit({
      segment,
      title: nextTitle,
      body: nextBody,
      assigneeVkId,
      priority,
      deadline,
    });
  }, [assigneeVkId, body, deadline, priority, props, segment, title]);

  return (
    <>
      <div className={s.darkBG} onClick={props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='task-form-title'>
        <div className={s.modalHeader}>
          <h5 className={s.heading} id='task-form-title'>{isEdit ? 'Редактировать тикет' : 'Новый тикет'}</h5>
        </div>
        <button type='button' className={s.closeBtn} onClick={props.onClose} aria-label='Закрыть'>
          <RiCloseLine />
        </button>
        <div className={s.modalContent}>
          <label className={s.field}>
            Сегмент
            <select
              className={s.input}
              value={segment}
              onChange={(event) => setSegment(event.target.value as TaskSegment)}
            >
              {TASK_SEGMENTS.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Короткое название
            <input
              className={s.input}
              value={title}
              maxLength={80}
              onChange={(event) => {
                setTitle(event.target.value);
                setError('');
              }}
            />
          </label>
          <label className={s.field}>
            {props.ticket?.status === 'IN_PROGRESS' || props.ticket?.status === 'DONE'
              ? 'Исполнитель'
              : 'Исполнитель (необязательно)'}
            <select
              className={s.input}
              value={assigneeVkId}
              onChange={(event) => {
                setAssigneeVkId(event.target.value);
                setError('');
              }}
            >
              <option value=''>Не назначен</option>
              {props.staff.map((person) => (
                <option key={person.vkId} value={person.vkId}>
                  {person.name} · {person.status}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Важность
            <select
              className={s.input}
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority)}
            >
              {TASK_PRIORITIES.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Крайний срок
            <TaskDateField value={deadline} onChange={setDeadline} />
          </label>
          <label className={s.field}>
            Суть задачи
            <textarea
              className={`${s.input} ${s.textarea}`}
              value={body}
              rows={5}
              onChange={(event) => {
                setBody(event.target.value);
                setError('');
              }}
            />
          </label>
          {error && <div className={s.error}>{error}</div>}
        </div>
        <div className={s.modalActions}>
          <button type='button' className={s.actionButton} onClick={props.onClose}>Отмена</button>
          <NavButton text={isEdit ? 'Сохранить' : 'Создать'} onclick={handleSubmit} />
        </div>
      </div>
    </>
  );
}
