import React from 'react';

import { UserEdit, UsersTable } from './users';

type Props = {
  status: string,
  resetKey: number,
};

export function UsersSelector(props: Props): JSX.Element {
  const [action, setAction] = React.useState<string>('table');
  const [editUserId, setEditUserId] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    setAction('table');
    setEditUserId(undefined);
  }, [props.resetKey]);

  const handleEditPlayer = React.useCallback((player: {
    id: number,
    vkLink: string,
  }) => {
    setEditUserId(String(player.id));
    setAction('edit');
  }, []);

  if (action === 'edit') {
    return (
      <UserEdit
        status={props.status}
        initialUserId={editUserId}
      />
    );
  }

  return <UsersTable onEdit={handleEditPlayer} canCreate={props.status === 'ADMIN'} status={props.status} />;
}
