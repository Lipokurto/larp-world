import Tooltip from 'react-tooltip-lite';

import { Difficulty } from './types';

import s from './roles.module.css';

const LABELS: Record<Difficulty, string> = {
  easy: 'лёгкая',
  medium: 'средняя',
  hard: 'сложная',
  none: 'нет',
};

const TOOLTIPS: Record<string, Partial<Record<Difficulty, { level: string; text: string }>>> = {
  Боевка: {
    easy: {
      level: 'Легкая',
      text: 'Мастера не планируют чтоб вы участвовали в большой боевке или активно командовали кем-то',
    },
    medium: {
      level: 'Средняя',
      text: 'Мыстера рассматривают варианты где вы активно участвуете в большой боевке',
    },
    hard: {
      level: 'Сложная',
      text: 'Мастера рассматривают эту роль как активную и ключевую в большой боевке с командным потенциалом',
    },
  },
  Социалка: {
    easy: {
      level: 'Легкая',
      text: 'мастера не планируют что вы будите активно социалить с другими игроками',
    },
    medium: {
      level: 'Средняя',
      text: 'Мастера рассматривают вашу роль как потенциально значимую в социальных взаимодейсвтиях',
    },
    hard: {
      level: 'Сложная',
      text: 'Мастера рассчитывают что вы будите активно участвовать в социальных ивентах и других социальных взаимодейсвтиях с игроками',
    },
  },
  Антураж: {
    easy: {
      level: 'Легкий',
      text: 'мастера просят вас пройти фотодопуск',
    },
    medium: {
      level: 'Средний',
      text: 'Ваш внешний вид и возможно вшей локации внешне должен хорошо подходить под вашу роль',
    },
    hard: {
      level: 'Сложный',
      text: 'Вы и ваша локация должны выглядеть исключительно хорошо',
    },
  },
};

type Props = {
  kind: string,
  value: Difficulty,
};

export function DifficultyMark(props: Props): JSX.Element {
  const tip = TOOLTIPS[props.kind]?.[props.value];
  const mark = (
    <span className={`${s.mark} ${s[props.value]}`}>
      <span className={s.markKind}>{props.kind}</span>
      <span className={s.markValue}>{LABELS[props.value]}</span>
    </span>
  );

  if (!tip) {
    return mark;
  }

  return (
    <Tooltip
      className={s.markTip}
      background='#1a1210'
      color='#efe2c4'
      direction='top'
      content={(
        <div className={s.tip}>
          <div>{props.kind}:</div>
          <div>{tip.level}:</div>
          <div>{tip.text}</div>
        </div>
      )}
    >
      {mark}
    </Tooltip>
  );
}
