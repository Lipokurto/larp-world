import React from 'react';

import { UserData } from './type';
import { PlayerCard } from './player-card';
import { useCabinetBoard } from './cabinet-board-context';
import tasksIcon from '../../assets/icons/admin/tasks.svg';

import s from './cabinet-shell.module.css';

type Props = {
  userData: UserData,
};

export function PlayerCabinet(props: Props): JSX.Element {
  const boardNav = useCabinetBoard();
  const boardOpen = Boolean(boardNav?.boardOpen);

  if (!boardNav) {
    return <PlayerCard userData={props.userData} />;
  }

  return (
    <div className={s.shell}>
      <div className={s.tabs}>
        <button
          type='button'
          className={`${s.tab} ${boardOpen ? s.active : ''}`}
          aria-pressed={boardOpen}
          onClick={() => {
            if (boardOpen) {
              boardNav.closeBoard();
              return;
            }

            boardNav.openBoard();
          }}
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
      </div>
      {boardOpen ? boardNav.board : <PlayerCard userData={props.userData} />}
    </div>
  );
}
