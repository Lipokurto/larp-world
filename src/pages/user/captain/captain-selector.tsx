import React from 'react';

import { UserData } from '../type';
import { CaptainTeam } from './captain-team';
import { CaptainBuild } from './captain-build';
import { CaptainPlayerCard } from './captain-player-card';

import s from './captain-selector.module.css';

type Props = {
  userData: UserData,
  vkId: string,
  isLoading: boolean,
  onCallback: () => void,
}

const tabs = [
  { id: 'player', label: 'Игрок' },
  { id: 'team', label: 'Команда' },
  { id: 'build', label: 'Строения' },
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
