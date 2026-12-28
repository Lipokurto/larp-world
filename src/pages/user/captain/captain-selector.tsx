import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { UserData } from '../type';
import { CaptainTeam } from './captain-team';
import { CaptainBuild } from './captain-build';
import { CaptainPlayerCard } from './captain-player-card';
import { PayRegistry } from '../../player/pay-registry';
import playerIcon from '../../../assets/icons/captain/player.svg';
import teamIcon from '../../../assets/icons/captain/team.png';
import buildingsIcon from '../../../assets/icons/captain/buildings.svg';
import payIcon from '../../../assets/icons/items/money.png';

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
  { id: 'pay', label: 'Регистрация взноса', icon: payIcon },
];

export function CaptainSelector(props: Props): JSX.Element {
  const [params, setParams] = useSearchParams();
  const [page, setPage] = React.useState<string>(params.get('tab') === 'pay' ? 'pay' : 'player');

  React.useEffect(() => {
    if (params.get('tab') === 'pay') {
      setPage('pay');
    }
  }, [params]);

  const openTab = (tabId: string) => {
    setPage(tabId);
    setParams(tabId === 'pay' ? { tab: 'pay' } : {});
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className={s.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type='button'
            className={`${s.tab} ${page === tab.id ? s.active : ''}`}
            aria-pressed={page === tab.id}
            onClick={() => openTab(tab.id)}
          >
            {tab.id === 'pay' ? (
              <img className={s.payIcon} src={tab.icon} alt='' />
            ) : (
              <span
                className={s.icon}
                style={{
                  WebkitMaskImage: `url(${tab.icon})`,
                  maskImage: `url(${tab.icon})`,
                }}
              />
            )}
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
      {page === 'pay' && <PayRegistry embedded />}
    </div>
  )
}
