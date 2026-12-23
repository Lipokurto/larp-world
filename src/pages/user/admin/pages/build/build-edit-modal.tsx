import React from 'react';
import { RiCloseLine } from 'react-icons/ri';

import { BuildForm } from '../../../components/forms';
import { BuildingsData } from './builds-table';

import modalStyles from '../users/create-char-modal/create-char-modal.module.css';

type Props = {
  building: BuildingsData,
  onClose: () => void,
  onSaved: () => void,
}

export function BuildEditModal(props: Props): JSX.Element {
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
        <button type='button' className={modalStyles.closeBtn} onClick={props.onClose} aria-label='Закрыть'>
          <RiCloseLine />
        </button>
        <div className={modalStyles.modalContent} style={{ height: 'auto', paddingTop: 28 }}>
          <BuildForm
            key={props.building.rowId}
            vkId={String(props.building.id || '')}
            name={props.building.name}
            type={props.building.buildingId || '0'}
            fullName={props.building.fullName}
            vkLink={props.building.vkLink}
            locationId={props.building.locationId}
            id={props.building.rowId}
            isLoading={false}
            isAdmin
            onSaved={props.onSaved}
          />
        </div>
      </div>
    </>
  );
}
