import { Difficulty } from './types';

import s from './roles.module.css';

const LABELS: Record<Difficulty, string> = {
  easy: 'лёгкая',
  medium: 'средняя',
  hard: 'сложная',
  none: 'нет',
};

type Props = {
  kind: string,
  value: Difficulty,
};

export function DifficultyMark(props: Props): JSX.Element {
  return (
    <span className={`${s.mark} ${s[props.value]}`} title={`${props.kind}: ${LABELS[props.value]}`}>
      <span className={s.markKind}>{props.kind}</span>
      <span className={s.markValue}>{LABELS[props.value]}</span>
    </span>
  );
}
