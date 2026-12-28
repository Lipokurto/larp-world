export const CABINET_FIELD_LIMIT = 128;

const SURNAME_PATTERN = /^[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*$/;
const NAME_PATTERN = /^[А-Яа-яЁё]+$/;

export type CabinetRequestDraft = {
  lastName: string,
  firstName: string,
  middleName: string,
};

export type CabinetRequestErrors = {
  lastName?: string,
  firstName?: string,
  middleName?: string,
  consent?: string,
};

export function sanitizeSurname(value: string): string {
  return value.replace(/[^А-Яа-яЁё-]/g, '').slice(0, CABINET_FIELD_LIMIT);
}

export function sanitizeName(value: string): string {
  return value.replace(/[^А-Яа-яЁё]/g, '').slice(0, CABINET_FIELD_LIMIT);
}

export function validateCabinetRequest(draft: CabinetRequestDraft, consent: boolean): CabinetRequestErrors {
  const errors: CabinetRequestErrors = {};
  const lastName = draft.lastName.trim();
  const firstName = draft.firstName.trim();
  const middleName = draft.middleName.trim();

  if (!lastName) {
    errors.lastName = 'Укажите фамилию';
  } else if (lastName.length > CABINET_FIELD_LIMIT || !SURNAME_PATTERN.test(lastName)) {
    errors.lastName = 'Фамилия: только кириллица, дефис допустим';
  }

  if (!firstName) {
    errors.firstName = 'Укажите имя';
  } else if (firstName.length > CABINET_FIELD_LIMIT || !NAME_PATTERN.test(firstName)) {
    errors.firstName = 'Имя: только кириллица';
  }

  if (middleName && (middleName.length > CABINET_FIELD_LIMIT || !NAME_PATTERN.test(middleName))) {
    errors.middleName = 'Отчество: только кириллица';
  }

  if (!consent) {
    errors.consent = 'Нужно согласие на обработку персональных данных';
  }

  return errors;
}
