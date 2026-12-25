export const BOARD_STATUSES = ['ADMIN', 'REGIONAL', 'QUEST', 'IGROTECH'] as const;

export type BoardRole = typeof BOARD_STATUSES[number];

export type TaskSegment = 'AHCH' | 'RULES' | 'SITE' | 'SCENARIO' | 'IGROTECH';

export type TaskColumn = 'NEW' | 'IN_PROGRESS' | 'DONE';

export type TaskPriority = 'NORMAL' | 'REQUIRED' | 'CRITICAL';

export type TaskTicket = {
  id: number,
  segment: TaskSegment,
  title: string,
  body: string,
  creator: string,
  assignee: string,
  assigneeVkId: string,
  status: TaskColumn,
  lastStatusChangedBy: string,
  priority: TaskPriority,
  deadline: string,
  result: string,
};

export type TaskDraft = {
  segment: TaskSegment,
  title: string,
  body: string,
  assigneeVkId: string,
  priority: TaskPriority,
  deadline: string,
};

export type TaskStaff = {
  vkId: string,
  name: string,
  status: string,
};

export const TASK_SEGMENTS: { id: TaskSegment; label: string }[] = [
  { id: 'AHCH', label: 'АХЧ' },
  { id: 'RULES', label: 'Правила' },
  { id: 'SITE', label: 'Сайт и электроника' },
  { id: 'SCENARIO', label: 'Сценарий' },
  { id: 'IGROTECH', label: 'Игротехи' },
];

export const TASK_COLUMNS: { id: TaskColumn; label: string }[] = [
  { id: 'NEW', label: 'Новое' },
  { id: 'IN_PROGRESS', label: 'В процессе' },
  { id: 'DONE', label: 'Готово' },
];

export const TASK_PRIORITIES: { id: TaskPriority; label: string }[] = [
  { id: 'NORMAL', label: 'Обычная задача' },
  { id: 'REQUIRED', label: 'Обязательная задача' },
  { id: 'CRITICAL', label: 'Критическая задача' },
];

export function canSeeTaskBoard(status: string): boolean {
  return BOARD_STATUSES.includes(status as BoardRole);
}

export function columnLabel(status: TaskColumn): string {
  return TASK_COLUMNS.find((column) => column.id === status)?.label || status;
}

export function segmentLabel(segment: TaskSegment): string {
  return TASK_SEGMENTS.find((item) => item.id === segment)?.label || segment;
}

export function priorityLabel(priority: TaskPriority): string {
  return TASK_PRIORITIES.find((item) => item.id === priority)?.label || priority;
}

export function formatDeadline(value: string): string {
  if (!value) {
    return 'Не указан';
  }

  const [year, month, day] = value.split('-');

  if (!year || !month || !day) {
    return value;
  }

  return `${day}.${month}.${year}`;
}
