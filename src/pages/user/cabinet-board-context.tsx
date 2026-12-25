import React from 'react';

export type CabinetBoardNav = {
  boardOpen: boolean,
  openBoard: () => void,
  closeBoard: () => void,
  board: React.ReactNode,
};

const CabinetBoardContext = React.createContext<CabinetBoardNav | null>(null);

type Props = {
  value: CabinetBoardNav,
  children: React.ReactNode,
};

export function CabinetBoardProvider(props: Props): JSX.Element {
  return (
    <CabinetBoardContext.Provider value={props.value}>
      {props.children}
    </CabinetBoardContext.Provider>
  );
}

export function useCabinetBoard(): CabinetBoardNav | null {
  return React.useContext(CabinetBoardContext);
}
