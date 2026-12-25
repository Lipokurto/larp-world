import React from 'react';

import { UserData } from '../type';
import { useCabinetBoard } from '../cabinet-board-context';
import { RegionalTeam } from './regional-team';
import { RegionalBuild } from './regional-build';
import { RegionalAllPlayers } from './regional-all-players';
import playersIcon from '../../../assets/icons/regional/players.svg';
import teamIcon from '../../../assets/icons/captain/team.png';
import buildingsIcon from '../../../assets/icons/captain/buildings.svg';
import tasksIcon from '../../../assets/icons/admin/tasks.svg';

import s from './regional-selector.module.css';

type Props = {
  userData: UserData,
  vkId: string,
  isLoading: boolean,
  onCallback: () => void,
}

const tabs = [
  { id: 'all', label: 'Все игроки', icon: playersIcon, iconClass: s.playersIcon },
  { id: 'team', label: 'Команда', icon: teamIcon, iconClass: '' },
  { id: 'build', label: 'Строения', icon: buildingsIcon, iconClass: '' },
];

export function RegionalSelector(props: Props): JSX.Element {
  const [page, setPage] = React.useState<string>('all');
  const boardNav = useCabinetBoard();
  const boardOpen = Boolean(boardNav?.boardOpen);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className={s.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type='button'
            className={`${s.tab} ${!boardOpen && page === tab.id ? s.active : ''}`}
            aria-pressed={!boardOpen && page === tab.id}
            onClick={() => {
              boardNav?.closeBoard();
              setPage(tab.id);
            }}
          >
            <span
              className={`${s.icon} ${tab.iconClass}`}
              style={{
                WebkitMaskImage: `url(${tab.icon})`,
                maskImage: `url(${tab.icon})`,
              }}
            />
            {tab.label}
          </button>
        ))}
        {boardNav && (
          <button
            type='button'
            className={`${s.tab} ${boardOpen ? s.active : ''}`}
            aria-pressed={boardOpen}
            onClick={boardNav.openBoard}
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
      </div>

      {boardOpen && boardNav ? boardNav.board : (
        <>
          {page === 'all' && <RegionalAllPlayers />}
          {page === 'team' && <RegionalTeam locationId={props.userData.locationId.value} />}
          {page === 'build' && <RegionalBuild locationId={props.userData.locationId.value} />}
        </>
      )}
    </div>
  )
}
