import React from 'react';

import { Chapter } from '../../../components';
import { SchemeModal } from './scheme-modal';
import {
  boardPrices,
  formatMoney,
  SCHEME_CATEGORIES,
  SCHEMES,
  Scheme,
  schemePrice,
  WOOD_SIZES,
} from './schemes';

import s from './build-calc.module.css';

export function BuildCalc(): JSX.Element {
  const [draftPrice, setDraftPrice] = React.useState('');
  const [cubePrice, setCubePrice] = React.useState(0);
  const [error, setError] = React.useState('');
  const [selected, setSelected] = React.useState<Scheme | null>(null);
  const [showBoardPrices, setShowBoardPrices] = React.useState(false);
  const prices = boardPrices(cubePrice);

  const handleCalculate = React.useCallback(() => {
    const normalized = draftPrice.trim().replace(',', '.');

    if (normalized === '' || Number.isNaN(Number(normalized))) {
      setError('Введено неверное значение');
      return;
    }

    if (normalized.length > 10) {
      setError('Введите число меньше 10 знаков');
      return;
    }

    setError('');
    setCubePrice(Number(normalized));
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
          <input
            className={s.input}
            value={draftPrice}
            inputMode='decimal'
            placeholder='Введите стоимость куба леса'
            onChange={(event) => setDraftPrice(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                handleCalculate();
              }
            }}
          />
          <button type='button' className={s.calcButton} onClick={handleCalculate}>Рассчитать</button>
        </div>
        {error && <div className={s.error}>{error}</div>}

        <button
          type='button'
          className={s.calcButton}
          onClick={() => setShowBoardPrices((value) => !value)}
        >
          Показать/скрыть цены на отдельные позиции
        </button>

        {showBoardPrices && (
          <div className={s.boardPrices}>
            {WOOD_SIZES.map((size, index) => (
              <div className={s.boardRow} key={size}>
                <span>{size}</span>
                <span>{formatMoney(prices[index])}</span>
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
