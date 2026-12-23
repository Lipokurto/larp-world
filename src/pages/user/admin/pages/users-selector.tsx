import React from 'react';

import { UserEdit, UsersTable, UserCreate, UsersStatistics } from './users';

type Props = {
  status: string,
};

export function UsersSelector(props: Props): JSX.Element {
  const [action, setAction] = React.useState<string>('table');
  const [editUserId, setEditUserId] = React.useState<string | undefined>(undefined);

  const handleEditPlayer = React.useCallback((player: {
    id: number,
    vkLink: string,
  }) => {
    setEditUserId(String(player.id));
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
          initialUserId={editUserId}
        />
      )
    }

    if (action === 'stats') {
      return <UsersStatistics status={props.status} />
    }

    return <UsersTable onEdit={handleEditPlayer} canCreate={props.status === 'ADMIN'} status={props.status} />
  }, [action, props.status, editUserId, handleEditPlayer]);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button onClick={() => setAction('table')} disabled={action === 'table'}>Таблица</button>
        {props.status === 'ADMIN' && <button onClick={() => setAction('create')} disabled={action === 'create'}>Создать</button>}
        <button onClick={() => setAction('stats')} disabled={action === 'stats'}>Статистика</button>
      </div>

      {renderUserAction}
    </>
  )
}