import React from 'react';
import { IoIosCheckbox, IoIosRemoveCircle } from 'react-icons/io';

export function renderStatusIcon(status: boolean): JSX.Element {
  return status
  ? <IoIosCheckbox style={{ color: 'green' }} />
  : <IoIosRemoveCircle style={{ color: 'red' }} />;
}

export function renderStatusIconFloat(status: string): JSX.Element {
  if (status === '0.5') {
    return <IoIosCheckbox style={{ color: 'orange' }} />;
  } else if (status === '1') {
    return <IoIosCheckbox style={{ color: 'green' }} />;
  } else {
    return <IoIosRemoveCircle style={{ color: 'red' }} />;
  }
}