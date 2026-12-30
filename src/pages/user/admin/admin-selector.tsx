import React from 'react';

import { Rules, Videos, UsersSelector, BuildsSelector } from './pages';
import { useCabinetBoard } from '../cabinet-board-context';
import { fetchModerateCounts } from '../../../api/moderate';
import { ModerationBoard } from '../moderation/moderation-board';
import { ModerateCounts } from '../moderation/types';
import { AdminRecommendationForm } from './pages/admin-recommendation-form';
import playersIcon from '../../../assets/icons/admin/players.svg';
import buildingsIcon from '../../../assets/icons/admin/buildings.png';
import rulesIcon from '../../../assets/icons/admin/rules.png';
import videosIcon from '../../../assets/icons/admin/videos.png';
import tasksIcon from '../../../assets/icons/admin/tasks.svg';
import moderationIcon from '../../../assets/icons/admin/moderation.svg';
import heartOutlineIcon from '../../../assets/icons/items/heart-outline.svg';

import s from './admin-selector.module.css';

type Props = {
  status: string,
  vkId: string,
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
  const [moderationOpen, setModerationOpen] = React.useState<boolean>(false);
  const [recommendationOpen, setRecommendationOpen] = React.useState<boolean>(false);
  const [counts, setCounts] = React.useState<ModerateCounts>({ user: 0, quest: 0, foto: 0, recommendation: 0 });

  const loadCounts = React.useCallback(async () => {
    if (props.status !== 'ADMIN') {
      return;
    }

    try {
      const nextCounts = await fetchModerateCounts(props.vkId);
      setCounts(nextCounts);
    } catch (error) {
      setCounts({ user: 0, quest: 0, foto: 0, recommendation: 0 });
    }
  }, [props.status, props.vkId]);

  React.useEffect(() => {
    loadCounts();
  }, [loadCounts]);

  const openPlayers = React.useCallback(() => {
    boardNav?.closeBoard();
    setModerationOpen(false);
    setRecommendationOpen(false);
    setPage('users');
    setUsersReset((value) => value + 1);
    setEditingUserId(undefined);
  }, [boardNav]);

  const handleEditingIdChange = React.useCallback((id?: string) => {
    setEditingUserId(id);
  }, []);

  const openAdminPage = React.useCallback((nextPage: string) => {
    boardNav?.closeBoard();
    setModerationOpen(false);
    setRecommendationOpen(false);
    setPage(nextPage);
  }, [boardNav]);

  const renderPage = React.useMemo(() => {
    if (moderationOpen) {
      return <ModerationBoard vkId={props.vkId} onChanged={loadCounts} />;
    }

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
  }, [boardNav, boardOpen, moderationOpen, page, props.status, props.vkId, usersReset, handleEditingIdChange, loadCounts]);

  return (
    <div>
      <div className={`${s.tabs} ${editingUserId ? s.tabsWithCaption : ''}`}>
        <AdminTab
          label={editingUserId ? 'Игрок' : 'Игроки'}
          icon={playersIcon}
          active={!boardOpen && !moderationOpen && page === 'users'}
          caption={editingUserId}
          onClick={openPlayers}
        />
        {props.status === 'ADMIN' && (
          <>
            <AdminTab label='Строения' icon={buildingsIcon} active={!boardOpen && !moderationOpen && page === 'build'} onClick={() => openAdminPage('build')} />
            <AdminTab label='Правила' icon={rulesIcon} active={!boardOpen && !moderationOpen && page === 'rules'} onClick={() => openAdminPage('rules')} />
            <AdminTab label='Видео' icon={videosIcon} active={!boardOpen && !moderationOpen && page === 'videos'} onClick={() => openAdminPage('videos')} />
            <AdminTab
              label='Добавить рекомендацию'
              icon={heartOutlineIcon}
              active={recommendationOpen}
              onClick={() => {
                boardNav?.closeBoard();
                setModerationOpen(false);
                setRecommendationOpen(true);
              }}
            />
          </>
        )}
        {boardNav && (
          <AdminTab
            label='Доска задач'
            icon={tasksIcon}
            active={boardOpen && !moderationOpen}
            onClick={() => {
              setModerationOpen(false);
              setRecommendationOpen(false);
              boardNav.openBoard();
            }}
          />
        )}
        {props.status === 'ADMIN' && (
          <button
            type='button'
            className={`${s.tab} ${moderationOpen ? s.active : ''}`}
            aria-label='Модерация'
            onClick={() => {
              boardNav?.closeBoard();
              setRecommendationOpen(false);
              setModerationOpen(true);
              loadCounts();
            }}
          >
            <span
              className={s.icon}
              style={{
                WebkitMaskImage: `url(${moderationIcon})`,
                maskImage: `url(${moderationIcon})`,
              }}
            />
            <span className={s.badges}>
              {counts.user > 0 && <span className={`${s.badge} ${s.badgeUser}`}>{counts.user}</span>}
              {counts.quest > 0 && <span className={`${s.badge} ${s.badgeQuest}`}>{counts.quest}</span>}
              {counts.foto > 0 && <span className={`${s.badge} ${s.badgeFoto}`}>{counts.foto}</span>}
              {counts.recommendation > 0 && <span className={`${s.badge} ${s.badgeRecommend}`}>{counts.recommendation}</span>}
            </span>
            <span className={s.label}>Модерация</span>
          </button>
        )}
      </div>

      {renderPage}

      {recommendationOpen && props.status === 'ADMIN' && (
        <AdminRecommendationForm
          vkId={props.vkId}
          onClose={() => setRecommendationOpen(false)}
          onCreated={() => setRecommendationOpen(false)}
        />
      )}

    </div>
  )
}
