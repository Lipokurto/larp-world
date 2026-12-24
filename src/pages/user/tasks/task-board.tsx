import React from 'react';
import { HiOutlineEye } from 'react-icons/hi';
import toast from 'react-hot-toast';

import { createTask, editTask, fetchTaskStaff, fetchTasks, moveTask } from '../../../api/tasks';
import { TaskCard } from './task-card';
import { TaskDetailsModal } from './task-details-modal';
import { TaskFormModal } from './task-form-modal';
import {
  TASK_COLUMNS,
  TASK_SEGMENTS,
  TaskColumn,
  TaskDraft,
  TaskSegment,
  TaskStaff,
  TaskTicket,
} from './types';

import s from './task-board.module.css';

type BoardSegment = TaskSegment | 'ALL';

type Props = {
  status: string,
  vkId: string,
};

export function TaskBoard(props: Props): JSX.Element {
  const [segment, setSegment] = React.useState<BoardSegment>('AHCH');
  const [tickets, setTickets] = React.useState<TaskTicket[]>([]);
  const [staff, setStaff] = React.useState<TaskStaff[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = React.useState<boolean>(false);
  const [mineOnly, setMineOnly] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [loadError, setLoadError] = React.useState<string>('');
  const [collapsed, setCollapsed] = React.useState<Record<TaskColumn, boolean>>({
    NEW: false,
    IN_PROGRESS: false,
    DONE: false,
  });
  const [draggingId, setDraggingId] = React.useState<number | null>(null);

  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId) || null;
  const editingTicket = tickets.find((ticket) => ticket.id === editingId) || null;
  const canManage = props.status === 'ADMIN';

  const loadBoard = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError('');
      const [nextTickets, nextStaff] = await Promise.all([
        fetchTasks(props.vkId),
        fetchTaskStaff(props.vkId),
      ]);
      setTickets(nextTickets);
      setStaff(nextStaff);
    } catch (error) {
      setLoadError('Не удалось загрузить доску задач.');
    } finally {
      setIsLoading(false);
    }
  }, [props.vkId]);

  React.useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const visibleTickets = tickets.filter((ticket) => {
    if (segment !== 'ALL' && ticket.segment !== segment) {
      return false;
    }

    if (mineOnly && ticket.assigneeVkId !== props.vkId) {
      return false;
    }

    return true;
  });

  const handleMove = React.useCallback(async (id: number, status: TaskColumn) => {
    const current = tickets.find((ticket) => ticket.id === id);

    if (!current || current.status === status) {
      setDraggingId(null);
      return;
    }

    try {
      const ticket = await moveTask(props.vkId, id, status);
      setTickets((items) => items.map((item) => (item.id === id ? ticket : item)));
      setCollapsed((value) => ({ ...value, [status]: false }));
    } catch (error) {
      toast.error('Не удалось перенести тикет');
      await loadBoard();
    } finally {
      setDraggingId(null);
    }
  }, [loadBoard, props.vkId, tickets]);

  const handleCreate = React.useCallback(async (payload: TaskDraft) => {
    try {
      const ticket = await createTask(props.vkId, payload);
      setTickets((items) => [ticket, ...items]);
      setSegment((current) => (current === 'ALL' ? current : payload.segment));
      setIsCreateOpen(false);
    } catch (error) {
      toast.error('Не удалось создать тикет');
    }
  }, [props.vkId]);

  const handleEdit = React.useCallback(async (payload: TaskDraft) => {
    if (!editingId) {
      return;
    }

    try {
      const ticket = await editTask(props.vkId, editingId, payload);
      setTickets((items) => items.map((item) => (item.id === editingId ? ticket : item)));
      setSegment((current) => (current === 'ALL' ? current : payload.segment));
      setEditingId(null);
    } catch (error) {
      toast.error('Не удалось сохранить тикет');
    }
  }, [editingId, props.vkId]);

  return (
    <section className={s.board}>
      <div className={s.boardHead}>
        <div>
          <h2 className={s.title}>Доска задач</h2>
        </div>
        <div className={s.headActions}>
          <button
            type='button'
            className={`${s.actionButton} ${mineOnly ? s.active : ''}`}
            aria-pressed={mineOnly}
            onClick={() => setMineOnly((value) => !value)}
          >
            {mineOnly ? 'Покажи все' : 'Посмотреть мои'}
          </button>
          {canManage && (
            <button
              type='button'
              className={s.actionButton}
              onClick={() => setIsCreateOpen(true)}
            >
              Создать тикет
            </button>
          )}
        </div>
      </div>

      <div className={s.segments} role='tablist' aria-label='Сегменты доски'>
        <button
          type='button'
          role='tab'
          aria-selected={segment === 'ALL'}
          className={`${s.segment} ${segment === 'ALL' ? s.active : ''}`}
          onClick={() => setSegment('ALL')}
        >
          <HiOutlineEye className={s.segmentIcon} aria-hidden />
          Все задачи
        </button>
        {TASK_SEGMENTS.map((item) => (
          <button
            key={item.id}
            type='button'
            role='tab'
            aria-selected={segment === item.id}
            className={`${s.segment} ${segment === item.id ? s.active : ''}`}
            onClick={() => setSegment(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading && <p className={s.empty}>Загружаем задачи...</p>}
      {!isLoading && loadError && <p className={s.empty}>{loadError}</p>}

      {!isLoading && !loadError && (
        <div className={s.columns}>
          {TASK_COLUMNS.map((column) => {
            const columnTickets = visibleTickets.filter((ticket) => ticket.status === column.id);
            const isCollapsed = collapsed[column.id];

            return (
              <div
                key={column.id}
                className={`${s.column} ${draggingId ? s.columnDrop : ''}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = 'move';
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  const id = Number(event.dataTransfer.getData('text/plain') || draggingId);
                  if (id) {
                    handleMove(id, column.id);
                  }
                }}
              >
                <button
                  type='button'
                  className={s.columnToggle}
                  aria-expanded={!isCollapsed}
                  onClick={() => setCollapsed((current) => ({
                    ...current,
                    [column.id]: !current[column.id],
                  }))}
                >
                  <span>{column.label}</span>
                  <span className={s.columnCount}>{columnTickets.length}</span>
                </button>
                {!isCollapsed && columnTickets.length === 0 && (
                  <p className={s.empty}>
                    {mineOnly ? 'Среди ваших задач здесь пусто.' : 'В этой колонке пока нет тикетов.'}
                  </p>
                )}
                {!isCollapsed && columnTickets.map((ticket) => (
                  <TaskCard
                    key={ticket.id}
                    ticket={ticket}
                    canEdit={canManage}
                    showSegment={segment === 'ALL'}
                    onDetails={setSelectedId}
                    onEdit={setEditingId}
                    onDragStart={setDraggingId}
                  />
                ))}
              </div>
            );
          })}
        </div>
      )}

      {selectedTicket && (
        <TaskDetailsModal
          ticket={selectedTicket}
          onClose={() => setSelectedId(null)}
        />
      )}

      {isCreateOpen && (
        <TaskFormModal
          segment={segment === 'ALL' ? 'AHCH' : segment}
          staff={staff}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={handleCreate}
        />
      )}

      {editingTicket && (
        <TaskFormModal
          ticket={editingTicket}
          segment={editingTicket.segment}
          staff={staff}
          onClose={() => setEditingId(null)}
          onSubmit={handleEdit}
        />
      )}
    </section>
  );
}
