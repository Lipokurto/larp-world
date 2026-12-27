import React from 'react';

import s from './status-check.module.css';

type Tone = 'ok' | 'partial' | 'missing';

export function statusTone(value: unknown): Tone {
  if (value === true) {
    return 'ok';
  }

  if (value === false || value === null || value === undefined) {
    return 'missing';
  }

  const text = String(value).trim().replace(',', '.');

  if (text === '' || text === '0') {
    return 'missing';
  }

  if (text === '0.5') {
    return 'partial';
  }

  const numeric = Number(text);

  if (text !== '' && !Number.isNaN(numeric)) {
    return numeric >= 1 ? 'ok' : 'missing';
  }

  return 'ok';
}

export function StatusCheck(props: { value: unknown }): JSX.Element {
  const tone = statusTone(props.value);
  const label = tone === 'ok' ? 'Есть' : tone === 'partial' ? 'Условно' : 'Нет';

  return (
    <span className={`${s.check} ${s[tone]}`} title={label} aria-label={label}>
      ✓
    </span>
  );
}
