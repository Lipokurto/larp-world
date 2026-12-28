import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { UserData } from './type';
import { PlayerCard } from './player-card';
import { useCabinetBoard } from './cabinet-board-context';
import { PayRegistry } from '../player/pay-registry';
import playerIcon from '../../assets/icons/captain/player.svg';
import tasksIcon from '../../assets/icons/admin/tasks.svg';
import payIcon from '../../assets/icons/items/ruble.png';

import s from './cabinet-shell.module.css';

type Props = {
  userData: UserData,
  vkId: string,
  onSaved: () => void,
};

export function PlayerCabinet(props: Props): JSX.Element {
  const boardNav = useCabinetBoard();
  const [params, setParams] = useSearchParams();
  const payOpen = params.get('tab') === 'pay';
  const boardOpen = Boolean(boardNav?.boardOpen) && !payOpen;

  const openPlayer = () => {
    boardNav?.closeBoard();
    setParams({});
  };

  const openBoard = () => {
    setParams({});
    boardNav?.openBoard();
  };

  const openPay = () => {
    boardNav?.closeBoard();
    setParams({ tab: 'pay' });
  };

  return (
    <div className={s.shell}>
      <div className={s.tabs}>
        <button
          type='button'
          className={`${s.tab} ${!boardOpen && !payOpen ? s.active : ''}`}
          aria-pressed={!boardOpen && !payOpen}
          onClick={openPlayer}
        >
          <span
            className={s.icon}
            style={{
              WebkitMaskImage: `url(${playerIcon})`,
              maskImage: `url(${playerIcon})`,
            }}
          />
          Игрок
        </button>
        {boardNav && (
          <button
            type='button'
            className={`${s.tab} ${boardOpen ? s.active : ''}`}
            aria-pressed={boardOpen}
            onClick={openBoard}
          >
            <span
              className={s.icon}
              style={{
                WebkitMaskImage: `url(${tasksIcon})`,
                maskImage: `url(${tasksIcon})`,
              }}
            />
            Доска задач
          </button>
        )}
        <button
          type='button'
          className={`${s.tab} ${payOpen ? s.active : ''}`}
          aria-pressed={payOpen}
          onClick={openPay}
        >
          <span
            className={s.icon}
            style={{
              WebkitMaskImage: `url(${payIcon})`,
              maskImage: `url(${payIcon})`,
            }}
          />
          Орг. взнос
        </button>
      </div>
      {payOpen ? <PayRegistry embedded /> : null}
      {!payOpen && boardOpen ? boardNav?.board : null}
      {!payOpen && !boardOpen ? (
        <PlayerCard userData={props.userData} vkId={props.vkId} onSaved={props.onSaved} />
      ) : null}
    </div>
  );
}
