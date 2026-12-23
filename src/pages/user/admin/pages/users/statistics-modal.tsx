import React from 'react';

import { UsersStatistics } from './users-statistics';

import modalStyles from './create-char-modal/create-char-modal.module.css';
import s from './users-table.module.css';

type Props = {
  status: string,
  onClose: () => void,
}

export function StatisticsModal(props: Props): JSX.Element {
  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={modalStyles.darkBG} onClick={props.onClose} />
      <div className={modalStyles.modal}>
        <div className={modalStyles.modalContent} style={{ height: 'auto', paddingTop: 16 }}>
          <UsersStatistics status={props.status} />
          <div className={s.actions} style={{ marginTop: 12, marginBottom: 4 }}>
            <button type='button' className={s.actionButton} onClick={props.onClose}>Ок</button>
          </div>
        </div>
      </div>
    </>
  );
}
