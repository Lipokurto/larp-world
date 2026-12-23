import React from 'react';

import { UserEdit, UsersTable, UserCreate, UsersStatistics } from './users';

type Props = {
  status: string,
};

export function UsersSelector(props: Props): JSX.Element {
  const [action, setAction] = React.useState<string>('table');
  const [editTarget, setEditTarget] = React.useState<{
    id: string,
    link: string,
  } | undefined>(undefined);

  const handleEditPlayer = React.useCallback((player: {
    id: number,
    vkLink: string,
  }) => {
    setEditTarget({ id: String(player.id), link: player.vkLink });
    setAction('edit');
  }, []);

  const renderUserAction = React.useMemo(() => {
    if (action === 'create') {
      return <UserCreate />
    }

    if (action === 'edit') {
      return (
        <UserEdit
          status={props.status}
          initialUserId={editTarget?.id}
          initialLink={editTarget?.link}
        />
      )
    }

    if (action === 'stats') {
      return <UsersStatistics status={props.status} />
    }

    return <UsersTable onEdit={handleEditPlayer} />
  }, [action, props.status, editTarget, handleEditPlayer]);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button onClick={() => setAction('table')} disabled={action === 'table'}>Таблица</button>
        <button onClick={() => { setEditTarget(undefined); setAction('edit'); }} disabled={action === 'edit'}>Редактировать</button>
        {props.status === 'ADMIN' && <button onClick={() => setAction('create')} disabled={action === 'create'}>Создать</button>}
        <button onClick={() => setAction('stats')} disabled={action === 'stats'}>Статистика</button>
      </div>

      {renderUserAction}
    </>
  )
}