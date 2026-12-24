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
  const unitPrice = schemePrice(props.scheme.unitBoards, props.prices);
  const detailsRef = React.useRef<HTMLDivElement>(null);
  const [scrollHint, setScrollHint] = React.useState({ up: false, down: false });
  const [scrollThumb, setScrollThumb] = React.useState({ visible: false, top: 0, height: 0 });

  const updateScrollHint = React.useCallback(() => {
    const details = detailsRef.current;

    if (!details) {
      return;
    }

    const overflow = details.scrollHeight > details.clientHeight + 2;
    const height = overflow
      ? Math.max(28, (details.clientHeight / details.scrollHeight) * details.clientHeight)
      : 0;
    const maxTop = Math.max(0, details.clientHeight - height);
    const top = overflow && details.scrollHeight > details.clientHeight
      ? (details.scrollTop / (details.scrollHeight - details.clientHeight)) * maxTop
      : 0;

    setScrollHint({
      up: details.scrollTop > 2,
      down: details.scrollTop + details.clientHeight < details.scrollHeight - 2,
    });
    setScrollThumb({ visible: overflow, top, height });
  }, []);

  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  React.useEffect(() => {
    const details = detailsRef.current;

    if (!details) {
      return undefined;
    }

    updateScrollHint();
    const observer = new ResizeObserver(updateScrollHint);
    observer.observe(details);

    return () => {
      observer.disconnect();
    };
  }, [props.scheme, updateScrollHint]);

  return (
    <>
      <div className={s.darkBG} onClick={props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-label={props.scheme.name}>
        <button className={s.closeBtn} onClick={props.onClose} aria-label='Закрыть'>
          <RiCloseLine />
        </button>
        <div className={s.modalHead}>
          <h2 className={s.modalTitle}>{props.scheme.name}</h2>
          <div className={`${s.drawing} ${s.modalDrawing}`}>
            <img className={s.modalImage} src={props.scheme.image} alt={props.scheme.name} />
            <div className={s.cutQr}>
              <div className={s.cutQrTitle}>Список распила</div>
              <img className={s.qrImage} src={props.scheme.qr} alt={`Список распила ${props.scheme.name}`} />
            </div>
          </div>

          <div className={s.priceGrid}>
            <div>Цена:</div>
            <div>{formatMoney(unitPrice)}</div>
          </div>
        </div>

        <div className={s.modalDetailsWrap}>
          {scrollHint.up && <div className={s.scrollHintTop} aria-hidden='true' />}
          <div className={s.modalDetails} ref={detailsRef} onScroll={updateScrollHint}>
            <LineList title='Доски на 1 шт' lines={props.scheme.boards} />
            <LineList title='Распил' lines={props.scheme.cuts} />
            <LineList title='Остатки' lines={props.scheme.rests} />
          </div>
          {scrollHint.down && <div className={s.scrollHintBottom} aria-hidden='true' />}
          {scrollThumb.visible && (
            <div className={s.scrollTrack} aria-hidden='true'>
              <div
                className={s.scrollThumb}
                style={{ height: scrollThumb.height, transform: `translateY(${scrollThumb.top}px)` }}
              />
            </div>
          )}
        </div>
        <div className={s.modalActions}>
          <NavButton text='Закрыть' onclick={props.onClose} />
        </div>
      </div>
    </>
  );
}
