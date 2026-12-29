import React from 'react';
import { useSearchParams } from 'react-router-dom';

import boardsIcon from '../../../assets/stroyak/icons/boards.png';
import { Chapter } from '../../../components';
import { HouseCalc } from '../house-calc/house-calc';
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

type CalcTab = 'house' | 'schemes';

type CalcTabItem = {
  id: CalcTab,
  label: string,
};

const TABS: CalcTabItem[] = [
  { id: 'house', label: 'Чертеж строения' },
  { id: 'schemes', label: 'Прочие чертежи' },
];

function readTab(value: string | null): CalcTab {
  return value === 'schemes' ? 'schemes' : 'house';
}

export function BuildCalc(): JSX.Element {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = readTab(searchParams.get('tab'));
  const [draftPrice, setDraftPrice] = React.useState('');
  const [selected, setSelected] = React.useState<Scheme | null>(null);
  const [showBoardPrices, setShowBoardPrices] = React.useState(false);
  const cubePrice = draftPrice === '' ? 0 : Number(draftPrice);
  const prices = boardPrices(cubePrice);
  const priceRows = boardPriceRows(cubePrice);

  const openTab = React.useCallback((nextTab: CalcTab) => {
    setSearchParams(nextTab === 'house' ? {} : { tab: nextTab });
    setSelected(null);
  }, [setSearchParams]);

  return (
    <div className={s.container}>
      <Chapter chapter='Мой строяк' />

      <div className={s.notice}>
        <b>ВНИМАНИЕ:</b> Этот калькулятор лишь помогает рассчитать стоимость леса исходя из цены куба. У каждого лесосклада могут быть свои цены и свои «погрешности».
        {tab === 'schemes' && <div>Мы не продаем и не собираем мебель.</div>}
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
            <span>=</span>
            <span>₽</span>
          </button>
          <input
            className={s.input}
            value={draftPrice}
            inputMode='numeric'
            pattern='[0-9]*'
            placeholder='Цена куба'
            onChange={(event) => setDraftPrice(event.target.value.replace(/\D/g, '').slice(0, 10))}
          />
        </div>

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

      <div className={s.tabs} role='tablist' aria-label='Чертежи'>
        {TABS.map((item) => (
          <button
            type='button'
            role='tab'
            key={item.id}
            className={`${s.tab} ${tab === item.id ? s.active : ''}`}
            aria-selected={tab === item.id}
            onClick={() => openTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div hidden={tab !== 'house'}>
        <HouseCalc cubePrice={cubePrice} />
      </div>

      {tab === 'schemes' && SCHEME_CATEGORIES.map((category) => (
        <section className={s.category} key={category}>
          <h2 className={s.sectionTitle}>{category}</h2>
          <div className={s.schemeList}>
            {SCHEMES.filter((scheme) => scheme.category === category).map((scheme) => {
              const unitPrice = schemePrice(scheme.unitBoards, prices);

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
                    <span>Цена:</span>
                    <span>{formatMoney(unitPrice)}</span>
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
