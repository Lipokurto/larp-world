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

        <div className={s.boardPrices}>
          {WOOD_SIZES.map((size, index) => (
            <div className={s.boardRow} key={size}>
              <span>{size}</span>
              <span>{formatMoney(prices[index])}</span>
            </div>
          ))}
        </div>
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
                  <img className={s.schemeImage} src={scheme.image} alt='' />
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
