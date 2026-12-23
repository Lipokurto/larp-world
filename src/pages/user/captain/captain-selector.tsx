import React from 'react';

import { UserData } from '../type';
import { CaptainTeam } from './captain-team';
import { CaptainBuild } from './captain-build';
import { CaptainPlayerCard } from './captain-player-card';
import playerIcon from '../../../assets/icons/captain/player.svg';
import teamIcon from '../../../assets/icons/captain/team.png';
import buildingsIcon from '../../../assets/icons/captain/buildings.svg';

import s from './captain-selector.module.css';

type Props = {
  userData: UserData,
  vkId: string,
  isLoading: boolean,
  onCallback: () => void,
}

const tabs = [
  { id: 'player', label: 'Игрок', icon: playerIcon },
  { id: 'team', label: 'Команда', icon: teamIcon },
  { id: 'build', label: 'Строения', icon: buildingsIcon },
];

export function CaptainSelector(props: Props): JSX.Element {
  const [page, setPage] = React.useState<string>('player');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className={s.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type='button'
            className={`${s.tab} ${page === tab.id ? s.active : ''}`}
            aria-pressed={page === tab.id}
            onClick={() => setPage(tab.id)}
          >
            <span
              className={s.icon}
              style={{
                WebkitMaskImage: `url(${tab.icon})`,
                maskImage: `url(${tab.icon})`,
              }}
            />
            {tab.label}
          </button>
        ))}
      </div>

      {page === 'player' && (
        <CaptainPlayerCard
          userData={props.userData}
          vkId={props.vkId}
        />
      )}
      {page === 'team' && <CaptainTeam locationId={props.userData.locationId.value} />}
      {page === 'build' && <CaptainBuild locationId={props.userData.locationId.value} />}
    </div>
  )
}
