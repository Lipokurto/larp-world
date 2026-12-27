import React from 'react';

import { CharacterHistoryItem } from './type';
import { StatusCheck } from './status-check';
import { getLocationNameById } from './utils/get-location-name-by-id';

import s from './character-history.module.css';

type Props = {
  items?: CharacterHistoryItem[],
}

export function CharacterHistory(props: Props): JSX.Element | null {
  const items = props.items || [];

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={s.history}>
      <div className={s.title}>История</div>
      <div className={s.list}>
        {items.map((item) => (
          <HistoryCard key={item.gameYear} item={item} />
        ))}
      </div>
    </div>
  );
}

function HistoryCard(props: { item: CharacterHistoryItem }): JSX.Element {
  const locationName = props.item.locationId
    ? getLocationNameById(props.item.locationId)
    : '—';

  return (
    <section className={s.card}>
      <div className={s.year}>{props.item.gameYear}</div>
      <div className={s.row}>
        <div className={s.label}>Имя персонажа</div>
        <div>{props.item.charName || '—'}</div>
      </div>
      <div className={s.row}>
        <div className={s.label}>Роль</div>
        <div>{props.item.role || '—'}</div>
      </div>
      <div className={s.row}>
        <div className={s.label}>Локация</div>
        <div>{locationName}</div>
      </div>
      <div className={s.row}>
        <div className={s.label}>Заявка</div>
        <div><StatusCheck value={props.item.playerRequest} /></div>
      </div>
      <div className={s.row}>
        <div className={s.label}>Фотодопуск</div>
        <div><StatusCheck value={props.item.photoCheck} /></div>
      </div>
      <div className={s.row}>
        <div className={s.label}>Взнос</div>
        <div><StatusCheck value={props.item.payment} /></div>
      </div>
      <div className={s.row}>
        <div className={s.label}>Квента</div>
        <div><StatusCheck value={props.item.story} /></div>
      </div>
    </section>
  );
}
