import React from 'react';

import { Rules, Videos, UsersSelector, BuildsSelector } from './pages';
import { useCabinetBoard } from '../cabinet-board-context';
import playersIcon from '../../../assets/icons/admin/players.svg';
import buildingsIcon from '../../../assets/icons/admin/buildings.png';
import rulesIcon from '../../../assets/icons/admin/rules.png';
import videosIcon from '../../../assets/icons/admin/videos.png';
import tasksIcon from '../../../assets/icons/admin/tasks.svg';

import s from './admin-selector.module.css';

type Props = {
  status: string,
};

type TabProps = {
  label: string,
  icon: string,
  active: boolean,
  caption?: string,
  onClick: () => void,
};

function AdminTab(props: TabProps): JSX.Element {
  return (
    <button
      type='button'
      className={`${s.tab} ${props.active ? s.active : ''}`}
      aria-label={props.caption ? `${props.label} ${props.caption}` : props.label}
      title={props.caption ? `${props.label} ${props.caption}` : props.label}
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
      {props.caption && <span className={s.caption}>{props.caption}</span>}
    </button>
  );
}

export function AdminSelector(props: Props): JSX.Element {
  const [page, setPage] = React.useState<string>('users');
  const [usersReset, setUsersReset] = React.useState<number>(0);
  const [editingUserId, setEditingUserId] = React.useState<string | undefined>(undefined);
  const boardNav = useCabinetBoard();
  const boardOpen = Boolean(boardNav?.boardOpen);

  const openPlayers = React.useCallback(() => {
    boardNav?.closeBoard();
    setPage('users');
    setUsersReset((value) => value + 1);
    setEditingUserId(undefined);
  }, [boardNav]);

  const handleEditingIdChange = React.useCallback((id?: string) => {
    setEditingUserId(id);
  }, []);

  const openAdminPage = React.useCallback((nextPage: string) => {
    boardNav?.closeBoard();
    setPage(nextPage);
  }, [boardNav]);

  const renderPage = React.useMemo(() => {
    if (boardOpen && boardNav) {
      return boardNav.board;
    }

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

    return (
      <UsersSelector
        status={props.status}
        resetKey={usersReset}
        onEditingIdChange={handleEditingIdChange}
      />
    )
  }, [boardNav, boardOpen, page, props.status, usersReset, handleEditingIdChange]);

  return (
    <div>
      <div className={`${s.tabs} ${editingUserId ? s.tabsWithCaption : ''}`}>
        <AdminTab
          label={editingUserId ? 'Игрок' : 'Игроки'}
          icon={playersIcon}
          active={!boardOpen && page === 'users'}
          caption={editingUserId}
          onClick={openPlayers}
        />
        {props.status === 'ADMIN' && (
          <>
            <AdminTab label='Строения' icon={buildingsIcon} active={!boardOpen && page === 'build'} onClick={() => openAdminPage('build')} />
            <AdminTab label='Правила' icon={rulesIcon} active={!boardOpen && page === 'rules'} onClick={() => openAdminPage('rules')} />
            <AdminTab label='Видео' icon={videosIcon} active={!boardOpen && page === 'videos'} onClick={() => openAdminPage('videos')} />
          </>
        )}
        {boardNav && (
          <AdminTab
            label='Доска задач'
            icon={tasksIcon}
            active={boardOpen}
            onClick={boardNav.openBoard}
          />
        )}
      </div>

      {renderPage}

    </div>
  )
}
