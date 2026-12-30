import React from 'react';
import toast from 'react-hot-toast';

import seeAllIcon from '../../../assets/icons/admin/see-all.png';
import { fetchModerateTickets, moveModerateTicket } from '../../../api/moderate';
import { ModerationModal } from './moderation-modal';
import {
  MODERATE_BOARDS,
  MODERATE_COLUMNS,
  ModerateBoard,
  ModerateStatus,
  ModerateTicket,
  isClosedStatus,
  moderateBoard,
  moderateCardTitle,
  moderateColumn,
  moderateTone,
} from './types';

import s from './moderation.module.css';

type Props = {
  vkId: string,
  onChanged: () => void,
};

function dotClass(type: string): string {
  const tone = moderateTone(type);
  if (tone === 'foto') {
    return s.dotFoto;
  }
  if (tone === 'quest') {
    return s.dotQuest;
  }
  if (tone === 'recommend') {
    return s.dotRecommend;
  }
  return s.dotUser;
}

export function ModerationBoard(props: Props): JSX.Element {
  const [board, setBoard] = React.useState<ModerateBoard>('USERS');
  const [tickets, setTickets] = React.useState<ModerateTicket[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState('');
  const [draggingId, setDraggingId] = React.useState<number | null>(null);
  const [dropColumn, setDropColumn] = React.useState<ModerateStatus | null>(null);

  const loadBoard = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError('');
      const nextTickets = await fetchModerateTickets(props.vkId);
      setTickets(nextTickets);
    } catch (error) {
      setLoadError('Не удалось загрузить модерацию.');
    } finally {
      setIsLoading(false);
    }
  }, [props.vkId]);

  React.useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId) || null;
  const visibleTickets = tickets.filter((ticket) => moderateBoard(ticket.type) === board);

  const handleMove = async (id: number, status: ModerateStatus) => {
    const current = tickets.find((ticket) => ticket.id === id);
    setDraggingId(null);
    setDropColumn(null);

    if (!current || current.status === status) {
      return;
    }

    if (isClosedStatus(current.status) || status === 'DONE') {
      toast.error('В «Готово» заявка попадает только после подтверждения');
      return;
    }

    try {
      await moveModerateTicket(props.vkId, id, status);
      await loadBoard();
      props.onChanged();
    } catch (error) {
      toast.error('Не удалось переместить заявку');
    }
  };

  return (
    <div className={s.board}>
      <div className={s.boards} role='tablist' aria-label='Доски модерации'>
        {MODERATE_BOARDS.map((item) => (
          <button
            key={item.id}
            type='button'
            role='tab'
            aria-selected={board === item.id}
            className={`${s.boardTab} ${board === item.id ? s.boardTabActive : ''}`}
            onClick={() => setBoard(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading && <p className={s.empty}>Загружаем заявки...</p>}
      {!isLoading && loadError && <p className={s.empty}>{loadError}</p>}

      {!isLoading && !loadError && (
        <div className={s.columns}>
          {MODERATE_COLUMNS.map((column) => {
            const columnTickets = visibleTickets.filter((ticket) => moderateColumn(ticket.status) === column.id);

            return (
              <div
                key={column.id}
                className={`${s.column} ${dropColumn === column.id ? s.columnDrop : ''}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDropColumn(column.id);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  const id = Number(event.dataTransfer.getData('text/plain') || draggingId);
                  if (id) {
                    handleMove(id, column.id);
                  }
                }}
              >
                <div className={s.columnTitle}>
                  <span>{column.label}</span>
                  <span>{columnTickets.length}</span>
                </div>
                {columnTickets.length === 0 && <p className={s.empty}>В этой колонке пока нет заявок.</p>}
                {columnTickets.map((ticket) => (
                  <article
                    key={ticket.id}
                    className={s.card}
                    draggable={!isClosedStatus(ticket.status)}
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', String(ticket.id));
                      setDraggingId(ticket.id);
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDropColumn(null);
                    }}
                  >
                    <span className={`${s.dot} ${dotClass(ticket.type)}`} />
                    <h3 className={s.cardTitle}>{moderateCardTitle(ticket)}</h3>
                    <button
                      type='button'
                      className={s.detailsButton}
                      aria-label='Просмотр заявки'
                      onClick={() => setSelectedId(ticket.id)}
                    >
                      <span
                        className={s.detailsIcon}
                        style={{
                          WebkitMaskImage: `url(${seeAllIcon})`,
                          maskImage: `url(${seeAllIcon})`,
                        }}
                      />
                    </button>
                  </article>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {selectedTicket && (
        <ModerationModal
          ticket={selectedTicket}
          vkId={props.vkId}
          onClose={() => setSelectedId(null)}
          onApproved={async () => {
            setSelectedId(null);
            await loadBoard();
            props.onChanged();
          }}
        />
      )}
    </div>
  );
}
