import React from 'react';
import toast from 'react-hot-toast';

import seeAllIcon from '../../../assets/icons/admin/see-all.png';

import { isAuthRequired } from '../../../api/request';
import { createTask, deleteTask, editTask, fetchTaskStaff, fetchTasks, moveTask } from '../../../api/tasks';
import { TaskCard } from './task-card';
import { TaskDeleteModal } from './task-delete-modal';
import { TaskDetailsModal } from './task-details-modal';
import { TaskFormModal } from './task-form-modal';
import { TaskResultModal } from './task-result-modal';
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
  const isIgrotech = props.status === 'IGROTECH';
  const [segment, setSegment] = React.useState<BoardSegment>(isIgrotech ? 'IGROTECH' : 'AHCH');
  const [tickets, setTickets] = React.useState<TaskTicket[]>([]);
  const [staff, setStaff] = React.useState<TaskStaff[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = React.useState<boolean>(false);
  const [resultTicketId, setResultTicketId] = React.useState<number | null>(null);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);
  const [mineOnly, setMineOnly] = React.useState<boolean>(false);
  const [unassignedOnly, setUnassignedOnly] = React.useState<boolean>(false);
  const [allTasksLocked, setAllTasksLocked] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isMoving, setIsMoving] = React.useState<boolean>(false);
  const [loadError, setLoadError] = React.useState<string>('');
  const [collapsed, setCollapsed] = React.useState<Record<TaskColumn, boolean>>({
    NEW: false,
    IN_PROGRESS: false,
    DONE: false,
  });
  const [draggingId, setDraggingId] = React.useState<number | null>(null);
  const [dropColumn, setDropColumn] = React.useState<TaskColumn | null>(null);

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
    if (isIgrotech && ticket.segment !== 'IGROTECH') {
      return false;
    }

    if (!isIgrotech && segment !== 'ALL' && ticket.segment !== segment) {
      return false;
    }

    if (mineOnly && ticket.assigneeVkId !== props.vkId) {
      return false;
    }

    if (unassignedOnly && ticket.assigneeVkId) {
      return false;
    }

    return true;
  });

  const handleMove = React.useCallback(async (id: number, status: TaskColumn) => {
    const current = tickets.find((ticket) => ticket.id === id);

    if (!current || current.status === status) {
      setDraggingId(null);
      setDropColumn(null);
      return;
    }

    if (current.status === 'DONE') {
      setDraggingId(null);
      setDropColumn(null);
      toast.error('Тикет из колонки «Готово» нельзя переместить');
      return;
    }

    if ((status === 'IN_PROGRESS' || status === 'DONE') && !current.assigneeVkId) {
      setDraggingId(null);
      setDropColumn(null);
      toast.error('В эту колонку можно перенести только тикет с исполнителем');
      return;
    }

    if (status === 'DONE') {
      setDraggingId(null);
      setDropColumn(null);
      setResultTicketId(id);
      return;
    }

    setIsMoving(true);

    try {
      const ticket = await moveTask(props.vkId, id, status);
      setTickets((items) => items.map((item) => (item.id === id ? ticket : item)));
      setCollapsed((value) => ({ ...value, [status]: false }));
    } catch (error) {
      toast.error('Не удалось перенести тикет');

      if (!isAuthRequired(error)) {
        await loadBoard();
      }
    } finally {
      setIsMoving(false);
      setDraggingId(null);
      setDropColumn(null);
    }
  }, [loadBoard, props.vkId, tickets]);

  const handleResultSave = React.useCallback(async (result: string) => {
    if (!resultTicketId) {
      return;
    }

    setIsMoving(true);

    try {
      const ticket = await moveTask(props.vkId, resultTicketId, 'DONE', result);
      setTickets((items) => items.map((item) => (item.id === resultTicketId ? ticket : item)));
      setCollapsed((value) => ({ ...value, DONE: false }));
      setResultTicketId(null);
    } catch (error) {
      toast.error('Не удалось сохранить итог');
    } finally {
      setIsMoving(false);
      setDraggingId(null);
      setDropColumn(null);
    }
  }, [props.vkId, resultTicketId]);

  const deletingTicket = tickets.find((ticket) => ticket.id === deletingId) || null;

  const handleDelete = React.useCallback(async () => {
    if (!deletingId) {
      return;
    }

    setIsMoving(true);

    try {
      await deleteTask(props.vkId, deletingId);
      setTickets((items) => items.filter((item) => item.id !== deletingId));
      setDeletingId(null);
      setSelectedId((current) => (current === deletingId ? null : current));
    } catch (error) {
      toast.error('Не удалось удалить тикет');
    } finally {
      setIsMoving(false);
    }
  }, [deletingId, props.vkId]);

  const handleCreate = React.useCallback(async (payload: TaskDraft) => {
    try {
      const ticket = await createTask(props.vkId, payload);
      setTickets((items) => [ticket, ...items]);
      setSegment((current) => (current === 'ALL' || isIgrotech ? current : payload.segment));
      setIsCreateOpen(false);
    } catch (error) {
      toast.error('Не удалось создать тикет');
    }
  }, [isIgrotech, props.vkId]);

  const handleEdit = React.useCallback(async (payload: TaskDraft) => {
    if (!editingId) {
      return;
    }

    try {
      const ticket = await editTask(props.vkId, editingId, payload);
      setTickets((items) => items.map((item) => (item.id === editingId ? ticket : item)));
      setSegment((current) => (current === 'ALL' || isIgrotech ? current : payload.segment));
      setEditingId(null);
    } catch (error) {
      toast.error('Не удалось сохранить тикет');
    }
  }, [editingId, isIgrotech, props.vkId]);

  return (
    <section className={s.board}>
      {isMoving && (
        <div className={s.boardLoader} role='status' aria-live='polite' aria-label='Загрузка'>
          <span className={s.boardSpinner} />
          <span>Загрузка</span>
        </div>
      )}
      <div className={s.boardHead}>
        <div className={s.headFilters}>
          <button
            type='button'
            className={`${s.actionButton} ${mineOnly ? s.active : ''}`}
            aria-pressed={mineOnly}
            onClick={() => {
              setMineOnly((value) => !value);
              setUnassignedOnly(false);
              setAllTasksLocked(false);
            }}
          >
            {mineOnly ? 'Покажи все' : 'Показать мои'}
          </button>
          <button
            type='button'
            className={`${s.actionButton} ${unassignedOnly ? s.active : ''}`}
            aria-pressed={unassignedOnly}
            onClick={() => {
              setUnassignedOnly((value) => !value);
              setMineOnly(false);
              setAllTasksLocked(false);
            }}
          >
            {unassignedOnly ? 'Покажи все' : 'Показать не назначенные'}
          </button>
        </div>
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

      <div className={s.segments} role='tablist' aria-label='Сегменты доски'>
        {!isIgrotech && (
          <button
            type='button'
            role='tab'
            aria-selected={segment === 'ALL'}
            className={`${s.segment} ${segment === 'ALL' ? s.active : ''}`}
            disabled={allTasksLocked}
            onClick={() => {
              setSegment('ALL');
              setAllTasksLocked(true);
            }}
          >
            <span
              className={s.segmentIconImage}
              style={{
                WebkitMaskImage: `url(${seeAllIcon})`,
                maskImage: `url(${seeAllIcon})`,
              }}
              aria-hidden
            />
            Все задачи
          </button>
        )}
        <div className={s.boardGroup} role='group' aria-label='Доски'>
          <span className={s.boardsLabel}>Доски:</span>
          {(isIgrotech
            ? TASK_SEGMENTS.filter((item) => item.id === 'IGROTECH')
            : TASK_SEGMENTS
          ).map((item) => (
            <button
              key={item.id}
              type='button'
              role='tab'
              aria-selected={isIgrotech || segment === item.id}
              className={`${s.segment} ${isIgrotech || segment === item.id ? s.active : ''}`}
              onClick={() => {
                if (!isIgrotech) {
                  setSegment(item.id);
                  setAllTasksLocked(false);
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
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
                className={`${s.column} ${draggingId ? s.columnDrop : ''} ${dropColumn === column.id ? s.columnDropActive : ''}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = 'move';
                  setDropColumn(column.id);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                    setDropColumn((current) => (current === column.id ? null : current));
                  }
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
                    {mineOnly
                      ? 'Среди ваших задач здесь пусто.'
                      : unassignedOnly
                        ? 'Неназначенных задач здесь нет.'
                        : 'В этой колонке пока нет тикетов.'}
                  </p>
                )}
                {!isCollapsed && columnTickets.map((ticket) => (
                  <TaskCard
                    key={ticket.id}
                    ticket={ticket}
                    canEdit={canManage}
                    showSegment={!isIgrotech && segment === 'ALL'}
                    onDetails={setSelectedId}
                    onEdit={setEditingId}
                    onDelete={setDeletingId}
                    dragging={draggingId === ticket.id}
                    onDragStart={setDraggingId}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDropColumn(null);
                    }}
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

      {resultTicketId && (
        <TaskResultModal
          saving={isMoving}
          onClose={() => {
            if (!isMoving) {
              setResultTicketId(null);
            }
          }}
          onSubmit={handleResultSave}
        />
      )}

      {deletingTicket && (
        <TaskDeleteModal
          title={deletingTicket.title}
          saving={isMoving}
          onClose={() => {
            if (!isMoving) {
              setDeletingId(null);
            }
          }}
          onConfirm={handleDelete}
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
