import React from 'react';
import toast from 'react-hot-toast';

import { approveModerateTicket, rejectModerateTicket } from '../../../api/moderate';
import { recommendationCategoryLabel } from '../recommendations/categories';
import {
  canApprove,
  isClosedStatus,
  ModerateTicket,
  moderateCardTitle,
  moderateTicketDescription,
  personName,
} from './types';

import s from './moderation.module.css';

type Props = {
  ticket: ModerateTicket,
  vkId: string,
  onClose: () => void,
  onApproved: () => void,
};

function modalText(ticket: ModerateTicket): string {
  const requestName = personName(ticket.lastName, ticket.firstName, ticket.middleName);
  const currentName = personName(ticket.currentLastName, ticket.currentFirstName, ticket.currentMiddleName);

  if (ticket.status === 'REJECTED') {
    return `Заявка отклонена\n${requestName}\n${ticket.vkLink}`;
  }

  if (ticket.type === 'NEW_USER') {
    return `Заявка на создание личного кабинета от\n${requestName}\n${ticket.vkLink}`;
  }

  if (ticket.type === 'CHANGE_USER') {
    return `Заявка на изменение данных игрока:\nТекущее: ${currentName}\nБудущее: ${requestName}`;
  }

  if (ticket.type === 'DELETE_USER') {
    return `Заявка на удаление личного кабинета:\n${requestName}\n${ticket.vkLink}`;
  }

  if (ticket.type === 'NEW_CHAR') {
    return `Заявка на создание персонажа:\n${ticket.charName}\n${ticket.role}\n${ticket.locationName || '—'}`;
  }

  if (ticket.type === 'CHANGE_CHAR') {
    return `Заявка на изменение персонажа:\nТекущее: ${ticket.currentCharName || '—'}, ${ticket.currentRole || '—'}, ${ticket.currentLocationName || '—'}\nБудущее: ${ticket.charName}, ${ticket.role}, ${ticket.locationName || '—'}`;
  }

  if (ticket.type === 'NEW_BUILD') {
    return `Заявка на создание строения:\n${ticket.buildingName || '—'}\n${ticket.buildingType || '—'}\n${ticket.locationName || '—'}\nХозяин: ${requestName}\n${ticket.vkLink}\nКапитан: ${ticket.captainName || '—'}`;
  }

  if (ticket.type === 'NEW_RECOMMEND') {
    return [
      'Заявка на рекомендацию',
      `Автор: ${requestName}`,
      `Название: ${ticket.recommendationTitle || '—'}`,
      `Ссылка: ${ticket.recommendationUrl || '—'}`,
      `Категория: ${recommendationCategoryLabel(ticket.recommendationCategory) || '—'}`,
      `Город: ${ticket.recommendationCity || '—'}`,
      `Комментарий: ${ticket.recommendationComment || '—'}`,
    ].join('\n');
  }

  if (ticket.type === 'NEW_BUG') {
    const description = moderateTicketDescription(ticket);

    return [
      moderateCardTitle(ticket),
      requestName,
      ticket.vkLink,
      description,
    ].filter(Boolean).join('\n');
  }

  return 'В разработке';
}

export function ModerationModal(props: Props): JSX.Element {
  const [isSaving, setIsSaving] = React.useState(false);
  const actionable = canApprove(props.ticket.type) && !isClosedStatus(props.ticket.status);

  const handleApprove = async () => {
    if (!actionable || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      await approveModerateTicket(props.vkId, props.ticket.id);
      props.onApproved();
    } catch (error) {
      toast.error('Не удалось подтвердить заявку');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReject = async () => {
    if (!actionable || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      await rejectModerateTicket(props.vkId, props.ticket.id);
      props.onApproved();
    } catch (error) {
      toast.error('Не удалось отклонить заявку');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className={s.darkBG} onClick={isSaving ? undefined : props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true'>
        <div className={s.modalText}>
          {modalText(props.ticket)}
          {props.ticket.type === 'NEW_RECOMMEND' && /^https?:\/\/[^/\s]+/i.test(props.ticket.recommendationUrl) && !props.ticket.recommendationUrl.includes('@') ? (
            <a
              className={s.modalLink}
              href={props.ticket.recommendationUrl}
              target='_blank'
              rel='noreferrer'
            >
              Открыть ссылку
            </a>
          ) : null}
        </div>
        <div className={s.modalActions}>
          {actionable ? (
            <>
              <button type='button' className={s.modalButton} onClick={handleApprove} disabled={isSaving}>
                Подтверждаю
              </button>
              <button type='button' className={s.modalButton} onClick={handleReject} disabled={isSaving}>
                Отклонить
              </button>
              <button type='button' className={s.modalButton} onClick={props.onClose} disabled={isSaving}>
                Отмена
              </button>
            </>
          ) : (
            <button type='button' className={s.modalButton} onClick={props.onClose}>Ок</button>
          )}
        </div>
      </div>
    </>
  );
}
