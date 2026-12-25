import React from 'react';

import editIcon from '../../../assets/icons/edit-player.png';
import seeAllIcon from '../../../assets/icons/admin/see-all.png';
import trashIcon from '../../../assets/icons/admin/trash.png';
import { priorityLabel, segmentLabel, TaskTicket } from './types';

import s from './task-board.module.css';

type Props = {
  ticket: TaskTicket,
  canEdit: boolean,
  showSegment: boolean,
  dragging: boolean,
  onDetails: (id: number) => void,
  onEdit: (id: number) => void,
  onDelete: (id: number) => void,
  onDragStart: (id: number) => void,
  onDragEnd: () => void,
};

function priorityClass(priority: TaskTicket['priority']): string {
  if (priority === 'CRITICAL') {
    return s.priorityCritical;
  }

  if (priority === 'REQUIRED') {
    return s.priorityRequired;
  }

  return s.priorityNormal;
}

export function TaskCard(props: Props): JSX.Element {
  const { ticket } = props;
  const importance = priorityLabel(ticket.priority);

  return (
    <article
      className={`${s.card} ${props.dragging ? s.cardDragging : ''} ${ticket.status === 'DONE' ? s.cardLocked : ''}`}
      draggable={ticket.status !== 'DONE'}
      onDragStart={(event) => {
        const card = event.currentTarget;
        const rect = card.getBoundingClientRect();
        const preview = card.cloneNode(true) as HTMLElement;
        preview.classList.add(s.cardDragImage);
        preview.style.width = `${rect.width}px`;
        document.body.appendChild(preview);
        event.dataTransfer.setDragImage(
          preview,
          event.clientX - rect.left,
          event.clientY - rect.top,
        );
        window.setTimeout(() => preview.remove(), 0);
        event.dataTransfer.setData('text/plain', String(ticket.id));
        event.dataTransfer.effectAllowed = 'move';
        props.onDragStart(ticket.id);
      }}
      onDragEnd={() => props.onDragEnd()}
    >
      <div className={s.cardHead}>
        {props.canEdit && (
          <button
            type='button'
            className={s.editButton}
            aria-label='Редактировать тикет'
            onClick={() => props.onEdit(ticket.id)}
          >
            <img src={editIcon} alt='' className={s.editIcon} />
          </button>
        )}
        <h3 className={s.cardTitle}>{ticket.title}</h3>
        <span className={s.priorityWrap}>
          <span
            className={`${s.priority} ${priorityClass(ticket.priority)}`}
            aria-label={importance}
          />
          <span className={s.priorityTooltip}>{importance}</span>
        </span>
      </div>
      {props.showSegment && <div className={s.cardSegment}>{segmentLabel(ticket.segment)}</div>}
      <div className={s.meta}>
        <div className={s.metaLabel}>Исполнитель</div>
        <div>{ticket.assignee || 'Не назначен'}</div>
        <div className={s.metaLabel}>Создатель</div>
        <div>{ticket.creator}</div>
      </div>
      {props.canEdit && (
        <button
          type='button'
          className={s.deleteButton}
          aria-label='Удалить задачу'
          draggable={false}
          onDragStart={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onClick={() => props.onDelete(ticket.id)}
        >
          <span
            className={s.deleteIcon}
            style={{
              WebkitMaskImage: `url(${trashIcon})`,
              maskImage: `url(${trashIcon})`,
            }}
          />
        </button>
      )}
      <div className={s.cardActions}>
        <span className={s.detailsWrap}>
          <button
            type='button'
            className={s.detailsButton}
            aria-label='Открыть задачу'
            onClick={() => props.onDetails(ticket.id)}
          >
            <span
              className={s.detailsIcon}
              style={{
                WebkitMaskImage: `url(${seeAllIcon})`,
                maskImage: `url(${seeAllIcon})`,
              }}
            />
          </button>
          <span className={s.detailsTooltip}>Открыть задачу</span>
        </span>
      </div>
    </article>
  );
}
