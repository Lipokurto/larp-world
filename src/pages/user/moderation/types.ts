export type ModerateStatus = 'NEW' | 'IN_PROCESS' | 'DONE' | 'REJECTED';

export type ModerateType =
  | 'NEW_USER'
  | 'CHANGE_USER'
  | 'DELETE_USER'
  | 'NEW_FOTO'
  | 'NEW_QUEST'
  | 'NEW_CHAR'
  | 'CHANGE_CHAR'
  | 'NEW_BUILD';

export type ModerateBoard = 'USERS' | 'FOTO' | 'QUEST';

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
};

export type ModerateCounts = {
  user: number,
  quest: number,
  foto: number,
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
];

export function moderateBoard(type: string): ModerateBoard {
  if (type.endsWith('_FOTO')) {
    return 'FOTO';
  }

  if (type.endsWith('_QUEST')) {
    return 'QUEST';
  }

  return 'USERS';
}

export function moderateTone(type: string): 'user' | 'foto' | 'quest' {
  if (type.endsWith('_FOTO')) {
    return 'foto';
  }

  if (type.endsWith('_QUEST')) {
    return 'quest';
  }

  return 'user';
}

export function personName(lastName: string, firstName: string, middleName: string): string {
  return [lastName, firstName, middleName].filter(Boolean).join(' ') || '—';
}

export function canApprove(type: string): boolean {
  return type === 'NEW_USER' || type === 'CHANGE_USER' || type === 'DELETE_USER' || type === 'NEW_CHAR' || type === 'CHANGE_CHAR' || type === 'NEW_BUILD';
}

export function isClosedStatus(status: string): boolean {
  return status === 'DONE' || status === 'REJECTED';
}

export function moderateColumn(status: string): ModerateStatus {
  return isClosedStatus(status) ? 'DONE' : status as ModerateStatus;
}
