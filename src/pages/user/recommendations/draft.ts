export type DraftErrors = {
  title?: string,
  url?: string,
  category?: string,
  city?: string,
  comment?: string,
};

export const TITLE_MAX = 128;
export const CITY_MAX = 64;
export const COMMENT_MAX = 256;

const CITY_PATTERN = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s.'’-]*$/;

function hasUnsafeMarkup(value: string): boolean {
  return /[<>]/.test(value);
}

export function isSafeUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.username && !parsed.password;
  } catch (error) {
    return false;
  }
}

function titleError(value: string): string | undefined {
  const title = value.trim();

  if (!title) {
    return 'Обязательное поле для заполнения';
  }

  if (title.length > TITLE_MAX) {
    return 'Не длиннее 128 символов';
  }

  if (hasUnsafeMarkup(title)) {
    return 'Проверьте название';
  }

  return undefined;
}

function urlError(value: string): string | undefined {
  const url = value.trim();

  if (!url) {
    return 'Обязательное поле для заполнения';
  }

  if (/\s/.test(url) || !isSafeUrl(url)) {
    return 'Ссылка должна начинаться с http:// или https://';
  }

  return undefined;
}

function cityError(value: string): string | undefined {
  const city = value.trim().replace(/\s+/g, ' ');

  if (!city) {
    return undefined;
  }

  if (city.length > CITY_MAX || hasUnsafeMarkup(city) || !CITY_PATTERN.test(city)) {
    return 'Проверьте город';
  }

  return undefined;
}

function commentError(value: string): string | undefined {
  const comment = value.trim();

  if (comment.length > COMMENT_MAX) {
    return 'Не длиннее 256 символов';
  }

  if (hasUnsafeMarkup(comment)) {
    return 'Проверьте комментарий';
  }

  return undefined;
}

export function validateRecommendationDraft(draft: {
  title: string,
  url: string,
  category: string,
  city: string,
  comment: string,
}): DraftErrors {
  return {
    title: titleError(draft.title),
    url: urlError(draft.url),
    category: draft.category ? undefined : 'Выберите категорию',
    city: cityError(draft.city),
    comment: commentError(draft.comment),
  };
}

export function draftHasErrors(errors: DraftErrors): boolean {
  return Boolean(errors.title || errors.url || errors.category || errors.city || errors.comment);
}

export function normalizeRecommendationDraft(draft: {
  title: string,
  url: string,
  category: string,
  city: string,
  comment: string,
}) {
  return {
    title: draft.title.trim(),
    url: draft.url.trim(),
    category: draft.category,
    city: draft.city.trim().replace(/\s+/g, ' '),
    comment: draft.comment.trim(),
  };
}
