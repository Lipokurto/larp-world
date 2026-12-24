import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import { NavButton } from '../../../components';
import { formatMoney, Scheme, SchemeLine, schemePrice } from './schemes';

import s from './build-calc.module.css';

type Props = {
  scheme: Scheme,
  prices: number[],
  onClose: () => void,
};

type LineListProps = {
  title: string,
  lines: SchemeLine[],
};

function LineList(props: LineListProps): JSX.Element | null {
  if (props.lines.length === 0) {
    return null;
  }

  return (
    <div className={s.block}>
      <div className={s.blockTitle}>{props.title}</div>
      {props.lines.map((line) => (
        <div className={s.line} key={`${props.title}-${line.label}`}>
          <span>{line.label}</span>
          <span>{line.count}</span>
        </div>
      ))}
    </div>
  );
}

export function SchemeModal(props: Props): JSX.Element {
  const [showQr, setShowQr] = React.useState(false);
  const unitPrice = schemePrice(props.scheme.unitBoards, props.prices);
  const optimumPrice = schemePrice(props.scheme.optimumBoards, props.prices);
  const saving = unitPrice * props.scheme.stuffCount - optimumPrice;

  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={s.darkBG} onClick={props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-label={props.scheme.name}>
        <button className={s.closeBtn} onClick={props.onClose} aria-label='Закрыть'>
          <RiCloseLine />
        </button>
        <div className={s.modalBody}>
          <h2 className={s.modalTitle}>{props.scheme.name}</h2>
          <div className={s.drawing}>
            <img className={s.modalImage} src={props.scheme.image} alt={props.scheme.name} />
          </div>

          <div className={s.priceGrid}>
            <div>Цена за 1 шт</div>
            <div>{formatMoney(unitPrice)}</div>
            <div>Цена за {props.scheme.stuffCount} шт</div>
            <div>{formatMoney(optimumPrice)}</div>
            <div>Экономия</div>
            <div>{formatMoney(saving)}</div>
          </div>

          <LineList title='Доски на 1 шт' lines={props.scheme.boards} />
          <LineList title='Распил' lines={props.scheme.cuts} />
          <LineList title='Остатки' lines={props.scheme.rests} />

          <button type='button' className={s.qrButton} onClick={() => setShowQr((value) => !value)}>
            {showQr ? 'Скрыть QR-code' : 'Показать QR-code'}
          </button>
          {showQr && <img className={s.qrImage} src={props.scheme.qr} alt={`QR-code ${props.scheme.name}`} />}
        </div>
        <div className={s.modalActions}>
          <NavButton text='Закрыть' onclick={props.onClose} />
        </div>
      </div>
    </>
  );
}
