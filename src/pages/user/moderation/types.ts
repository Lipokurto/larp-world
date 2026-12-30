export type ModerateStatus = 'NEW' | 'IN_PROCESS' | 'DONE' | 'REJECTED';

export type ModerateType =
  | 'NEW_USER'
  | 'CHANGE_USER'
  | 'DELETE_USER'
  | 'NEW_FOTO'
  | 'NEW_QUEST'
  | 'NEW_CHAR'
  | 'CHANGE_CHAR'
  | 'NEW_BUILD'
  | 'NEW_RECOMMEND'
  | 'NEW_BUG';

export type ModerateBoard = 'USERS' | 'FOTO' | 'QUEST' | 'RECOMMENDATIONS';

export type ModerateTicket = {
  id: number,
  type: ModerateType | string,
  status: ModerateStatus,
  title: string,
  lastName: string,
  firstName: string,
  middleName: string,
  vkLink: string,
  vkId: string,
  currentLastName: string,
  currentFirstName: string,
  currentMiddleName: string,
  charName: string,
  role: string,
  locationId: number | null,
  locationName: string,
  currentCharName: string,
  currentRole: string,
  currentLocationName: string,
  buildingName: string,
  buildingId: number | null,
  buildingType: string,
  captainVkId: string,
  captainName: string,
  recommendationId: number | null,
  recommendationTitle: string,
  recommendationUrl: string,
  recommendationCategory: string,
  recommendationCity: string,
  recommendationComment: string,
  description?: string,
  comment?: string,
};

export type ModerateCounts = {
  user: number,
  quest: number,
  foto: number,
  recommendation: number,
};

export const MODERATE_COLUMNS: { id: ModerateStatus; label: string }[] = [
  { id: 'NEW', label: 'Новое' },
  { id: 'IN_PROCESS', label: 'В процессе' },
  { id: 'DONE', label: 'Готово' },
];

export const MODERATE_BOARDS: { id: ModerateBoard; label: string }[] = [
  { id: 'USERS', label: 'Пользователи' },
  { id: 'FOTO', label: 'Фотодопуск' },
  { id: 'QUEST', label: 'Квенты' },
  { id: 'RECOMMENDATIONS', label: 'Рекомендации' },
];

export function moderateBoard(type: string): ModerateBoard {
  if (type.endsWith('_FOTO')) {
    return 'FOTO';
  }

  if (type.endsWith('_QUEST')) {
    return 'QUEST';
  }

  if (type === 'NEW_RECOMMEND' || type.endsWith('_RECOMMEND')) {
    return 'RECOMMENDATIONS';
  }

  return 'USERS';
}

export function moderateTone(type: string): 'user' | 'foto' | 'quest' | 'recommend' {
  if (type.endsWith('_FOTO')) {
    return 'foto';
  }

  if (type.endsWith('_QUEST')) {
    return 'quest';
  }

  if (type === 'NEW_RECOMMEND' || type.endsWith('_RECOMMEND')) {
    return 'recommend';
  }

  return 'user';
}

export function personName(lastName: string, firstName: string, middleName: string): string {
  return [lastName, firstName, middleName].filter(Boolean).join(' ') || '—';
}

export function moderateCardTitle(ticket: ModerateTicket): string {
  if (ticket.type === 'NEW_BUG' && (!ticket.title || ticket.title === 'NEW_BUG')) {
    return 'Ошибка данных';
  }

  return ticket.title;
}

export function moderateTicketDescription(ticket: ModerateTicket): string {
  return [ticket.description, ticket.comment]
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter(Boolean)
    .join('\n');
}

export function canApprove(type: string): boolean {
  return type === 'NEW_USER' || type === 'CHANGE_USER' || type === 'DELETE_USER' || type === 'NEW_CHAR' || type === 'CHANGE_CHAR' || type === 'NEW_BUILD' || type === 'NEW_RECOMMEND';
}

export function isClosedStatus(status: string): boolean {
  return status === 'DONE' || status === 'REJECTED';
}

export function moderateColumn(status: string): ModerateStatus {
  return isClosedStatus(status) ? 'DONE' : status as ModerateStatus;
}
