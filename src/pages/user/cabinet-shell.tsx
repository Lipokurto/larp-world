import React from 'react';

import { CabinetBoardProvider } from './cabinet-board-context';

type Props = {
  cabinet: React.ReactNode,
  board: React.ReactNode,
};

export function CabinetShell(props: Props): JSX.Element {
  const [boardOpen, setBoardOpen] = React.useState<boolean>(false);

  const value = React.useMemo(() => ({
    boardOpen,
    openBoard: () => setBoardOpen(true),
    closeBoard: () => setBoardOpen(false),
    board: props.board,
  }), [boardOpen, props.board]);

  return (
    <CabinetBoardProvider value={value}>
      {props.cabinet}
    </CabinetBoardProvider>
  );
}
