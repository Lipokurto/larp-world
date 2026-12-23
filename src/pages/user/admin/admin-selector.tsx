import React from 'react';

import { Rules, Videos, UsersSelector, BuildsSelector } from './pages';
import playersIcon from '../../../assets/icons/admin/players.svg';
import buildingsIcon from '../../../assets/icons/admin/buildings.png';
import rulesIcon from '../../../assets/icons/admin/rules.png';
import videosIcon from '../../../assets/icons/admin/videos.png';

import s from './admin-selector.module.css';

type Props = {
  status: string,
};

type TabProps = {
  label: string,
  icon: string,
  active: boolean,
  onClick: () => void,
};

function AdminTab(props: TabProps): JSX.Element {
  return (
    <button
      type='button'
      className={`${s.tab} ${props.active ? s.active : ''}`}
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
    >
      <span
        className={s.icon}
        style={{
          WebkitMaskImage: `url(${props.icon})`,
          maskImage: `url(${props.icon})`,
        }}
      />
      <span className={s.label}>{props.label}</span>
    </button>
  );
}

export function AdminSelector(props: Props): JSX.Element {
  const [page, setPage] = React.useState<string>('users');
  const [usersReset, setUsersReset] = React.useState<number>(0);

  const openPlayers = React.useCallback(() => {
    setPage('users');
    setUsersReset((value) => value + 1);
  }, []);

  const renderPage = React.useMemo(() => {
    if (page === 'rules') {
      return (
        <Rules />
      )
    }

    if (page === 'videos') {
      return (
        <Videos />
      )
    }

    if (page === 'build') {
      return (
        <BuildsSelector />
      )
    }

    return <UsersSelector status={props.status} resetKey={usersReset} />
  }, [page, props.status, usersReset]);

  return (
    <div>
      <div className={s.tabs}>
        <AdminTab label='Игроки' icon={playersIcon} active={page === 'users'} onClick={openPlayers} />
        {props.status === 'ADMIN' && (
          <>
            <AdminTab label='Строения' icon={buildingsIcon} active={page === 'build'} onClick={() => setPage('build')} />
            <AdminTab label='Правила' icon={rulesIcon} active={page === 'rules'} onClick={() => setPage('rules')} />
            <AdminTab label='Видео' icon={videosIcon} active={page === 'videos'} onClick={() => setPage('videos')} />
          </>
        )}
      </div>

      {renderPage}

    </div>
  )
}
