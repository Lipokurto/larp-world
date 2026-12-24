import React from 'react';

import boardsIcon from '../../../assets/stroyak/icons/boards.png';
import equalsIcon from '../../../assets/stroyak/icons/equals.png';
import rubleIcon from '../../../assets/stroyak/icons/ruble.png';
import { Chapter } from '../../../components';
import { SchemeModal } from './scheme-modal';
import {
  boardPriceRows,
  boardPrices,
  formatMoney,
  SCHEME_CATEGORIES,
  SCHEMES,
  Scheme,
  schemePrice,
} from './schemes';

import s from './build-calc.module.css';

export function BuildCalc(): JSX.Element {
  const [draftPrice, setDraftPrice] = React.useState('');
  const [cubePrice, setCubePrice] = React.useState(0);
  const [error, setError] = React.useState('');
  const [selected, setSelected] = React.useState<Scheme | null>(null);
  const [showBoardPrices, setShowBoardPrices] = React.useState(false);
  const prices = boardPrices(cubePrice);
  const priceRows = boardPriceRows(cubePrice);

  const handleCalculate = React.useCallback(() => {
    if (draftPrice === '') {
      setError('Введено неверное значение');
      return;
    }

    setError('');
    setCubePrice(Number(draftPrice));
  }, [draftPrice]);

  return (
    <div className={s.container}>
      <Chapter chapter='Мой строяк' />

      <div className={s.notice}>
        <b>ВНИМАНИЕ:</b> Этот калькулятор лишь помогает рассчитать стоимость отдельных досок исходя из куба леса. У каждого лесосклада могут быть свои цены и свои «погрешности». Калькулятор нужен для понимания базовых схем сбора и примерной стоимости материалов.
        <div>Мы не продаем и не собираем мебель.</div>
        <div>Цель данной страницы — облегчить расчёты и понимание сборки.</div>
      </div>

      <section className={s.calculator}>
        <h2 className={s.sectionTitle}>Стоимость куба леса</h2>
        <div className={s.calcRow}>
          <button
            type='button'
            className={`${s.priceToggle} ${showBoardPrices ? s.priceToggleOpen : ''}`}
            aria-pressed={showBoardPrices}
            aria-label='Показать/скрыть цены на отдельные позиции'
            onClick={() => setShowBoardPrices((value) => !value)}
          >
            <img src={boardsIcon} alt='' />
            <img src={equalsIcon} alt='' />
            <img src={rubleIcon} alt='' />
          </button>
          <input
            className={s.input}
            value={draftPrice}
            inputMode='numeric'
            pattern='[0-9]*'
            placeholder='Цена куба'
            onChange={(event) => setDraftPrice(event.target.value.replace(/\D/g, '').slice(0, 10))}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                handleCalculate();
              }
            }}
          />
          <button type='button' className={s.calcButton} onClick={handleCalculate}>Рассчитать</button>
        </div>
        {error && <div className={s.error}>{error}</div>}

        {showBoardPrices && (
          <div className={s.boardPrices}>
            {priceRows.map((row) => (
              <div className={s.boardRow} key={row.size}>
                <span>{row.size}</span>
                <span>{formatMoney(row.price)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {SCHEME_CATEGORIES.map((category) => (
        <section className={s.category} key={category}>
          <h2 className={s.sectionTitle}>{category}</h2>
          <div className={s.schemeList}>
            {SCHEMES.filter((scheme) => scheme.category === category).map((scheme) => {
              const unitPrice = schemePrice(scheme.unitBoards, prices);
              const optimumPrice = schemePrice(scheme.optimumBoards, prices);
              const saving = unitPrice * scheme.stuffCount - optimumPrice;

              return (
                <button
                  type='button'
                  className={s.schemeCard}
                  key={scheme.id}
                  onClick={() => setSelected(scheme)}
                >
                  <div className={s.schemeName}>{scheme.name}</div>
                  <div className={s.drawing}>
                    <img className={s.schemeImage} src={scheme.image} alt='' />
                  </div>
                  <div className={s.schemePrice}>
                    <span>Цена за 1 шт</span>
                    <span>{formatMoney(unitPrice)}</span>
                  </div>
                  <div className={s.schemePrice}>
                    <span>Цена за {scheme.stuffCount} шт</span>
                    <span>{formatMoney(optimumPrice)}</span>
                  </div>
                  <div className={s.schemePrice}>
                    <span>Экономия</span>
                    <span>{formatMoney(saving)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {selected && (
        <SchemeModal
          scheme={selected}
          prices={prices}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
