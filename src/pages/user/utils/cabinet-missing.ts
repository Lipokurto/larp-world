const CABINET_MISSING_KEY = 'darkAgesCabinetMissing';

export function markCabinetMissing(): void {
  sessionStorage.setItem(CABINET_MISSING_KEY, '1');
}

export function clearCabinetMissing(): void {
  sessionStorage.removeItem(CABINET_MISSING_KEY);
}

export function isCabinetMissing(): boolean {
  return sessionStorage.getItem(CABINET_MISSING_KEY) === '1';
}
