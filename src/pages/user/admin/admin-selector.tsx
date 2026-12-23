import React from 'react';

import { Rules, Videos, UsersSelector, BuildsSelector } from './pages';

type Props = {
  status: string,
};

export function AdminSelector(props: Props): JSX.Element {
  const [page, setPage] = React.useState<string>('users');
  const [usersReset, setUsersReset] = React.useState<number>(0);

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
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={() => {
            setPage('users');
            setUsersReset((value) => value + 1);
          }}
        >Игроки</button>
        {props.status === 'ADMIN' && (
          <>
            <button onClick={() => setPage('build')} disabled={page === 'build'}>Строения</button>
            <button onClick={() => setPage('rules')} disabled={page === 'rules'}>Правила</button>
            <button onClick={() => setPage('videos')} disabled={page === 'videos'}>Видео</button>
          </>
        )}
      </div>

      {renderPage}

    </div>
  )
}