import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { UserData } from './type';
import { PlayerCard } from './player-card';
import { useCabinetBoard } from './cabinet-board-context';
import { PayRegistry } from '../player/pay-registry';
import { MyRecommendations } from './recommendations/my-recommendations';
import playerIcon from '../../assets/icons/captain/player.svg';
import tasksIcon from '../../assets/icons/admin/tasks.svg';
import payIcon from '../../assets/icons/items/ruble.png';
import heartOutlineIcon from '../../assets/icons/items/heart-outline.svg';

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
  const recommendationsOpen = params.get('tab') === 'recommendations';
  const boardOpen = Boolean(boardNav?.boardOpen) && !payOpen && !recommendationsOpen;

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

  const openRecommendations = () => {
    boardNav?.closeBoard();
    setParams({ tab: 'recommendations' });
  };

  return (
    <div className={s.shell}>
      <div className={s.tabs}>
        <button
          type='button'
          className={`${s.tab} ${!boardOpen && !payOpen && !recommendationsOpen ? s.active : ''}`}
          aria-pressed={!boardOpen && !payOpen && !recommendationsOpen}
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
        <button
          type='button'
          className={`${s.tab} ${recommendationsOpen ? s.active : ''}`}
          aria-pressed={recommendationsOpen}
          onClick={openRecommendations}
        >
          <span
            className={s.icon}
            style={{
              WebkitMaskImage: `url(${heartOutlineIcon})`,
              maskImage: `url(${heartOutlineIcon})`,
            }}
          />
          Мои рекомендации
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
      {recommendationsOpen ? <MyRecommendations vkId={props.vkId} /> : null}
      {!payOpen && !recommendationsOpen && boardOpen ? boardNav?.board : null}
      {!payOpen && !recommendationsOpen && !boardOpen ? (
        <PlayerCard userData={props.userData} vkId={props.vkId} onSaved={props.onSaved} />
      ) : null}
    </div>
  );
}
