import React from 'react';

import { UserData } from '../type';
import { CaptainTeam } from './captain-team';
import { CaptainBuild } from './captain-build';
import { CaptainPlayerCard } from './captain-player-card';

type Props = {
  userData: UserData,
  vkId: string,
  isLoading: boolean,
  onCallback: () => void,
}

export function CaptainSelector(props: Props): JSX.Element {
  const [page, setPage] = React.useState<string>('player');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div>
        <button onClick={() => setPage('player')} disabled={page === 'player'}>Игрок</button>
        <button onClick={() => setPage('team')} disabled={page === 'team'}>Команда</button>
        <button onClick={() => setPage('build')} disabled={page === 'build'}>Строения</button>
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
