import React from 'react';

import s from './registry.module.css';

type Props = {
  index: number,
  label: string,
  children: React.ReactNode,
};

export function RegistrationStep(props: Props): JSX.Element {
  const mark = String(props.index).padStart(2, '0');

  return (
    <article className={s.step}>
      <div className={s.stepMark}>{mark}</div>
      <div className={s.stepBody}>
        <h2 className={s.stepTitle}>{props.label}</h2>
        <div className={s.stepText}>{props.children}</div>
      </div>
    </article>
  );
}
