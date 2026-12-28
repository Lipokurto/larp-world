import React from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { RiCloseLine } from 'react-icons/ri';

import { captainBuildingRequest } from '../../../api/buildings';
import { InputForm, SelectForm } from '../components/ui-kit';
import { useAppSelector } from '../../../redux/hooks';
import { getLocationNameById } from '../utils/get-location-name-by-id';

import modalStyles from '../admin/pages/users/create-char-modal/create-char-modal.module.css';
import s from './captain-build.module.css';

type Props = {
  accessToken: string,
  locationId: string,
  onClose: () => void,
};

export function CaptainBuildCreateModal(props: Props): JSX.Element {
  const { buildings } = useAppSelector((state) => state.appData);
  const [vkLink, setVkLink] = React.useState('');
  const [name, setName] = React.useState('');
  const [buildingType, setBuildingType] = React.useState('0');
  const [isSaving, setIsSaving] = React.useState(false);
  const locationName = getLocationNameById(Number(props.locationId));

  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  const typeOptions = React.useMemo(() => (
    <>
      <option disabled value='0' hidden>Выберите тип строения</option>
      {buildings.map((building) => (
        <option value={building.id} key={building.id}>{building.type}</option>
      ))}
    </>
  ), [buildings]);

  const handleSubmit = async () => {
    if (isSaving) {
      return;
    }

    if (!vkLink.trim() || !name.trim() || buildingType === '0') {
      toast.error('Заполните ссылку ВК, название и тип строения');
      return;
    }

    setIsSaving(true);
    try {
      const response = await axios.post(captainBuildingRequest, {
        access_token: props.accessToken,
        vk_link: vkLink,
        name,
        building_id: Number(buildingType),
      });
      toast.success(response.data?.message || 'Запрос на создание строения отправлен, в ближайшее время новое строение отобразится в личном кабинете');
      props.onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Не удалось отправить заявку');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className={modalStyles.darkBG} onClick={isSaving ? undefined : props.onClose} />
      <div className={modalStyles.modal} role='dialog' aria-modal='true' aria-labelledby='captain-build-create-title'>
        <button type='button' className={modalStyles.closeBtn} onClick={props.onClose} aria-label='Закрыть' disabled={isSaving}>
          <RiCloseLine />
        </button>
        <div className={modalStyles.modalContent} style={{ height: 'auto', paddingTop: 28 }}>
          <div className={s.modalForm}>
            <h3 id='captain-build-create-title' className={s.modalTitle}>Создать строение</h3>
            <InputForm
              label='Ссылка на профиль ВК хозяина'
              type='text'
              name='vkLink'
              value={vkLink}
              onChange={(event) => setVkLink(event.target.value)}
              isLoading={isSaving}
              disabled={isSaving}
            />
            <InputForm
              label='Название строения'
              type='text'
              name='name'
              value={name}
              onChange={(event) => setName(event.target.value)}
              isLoading={isSaving}
              disabled={isSaving}
            />
            <SelectForm
              label='Тип строения'
              name='type'
              value={buildingType}
              onSelectChange={(event) => setBuildingType(event.target.value)}
              options={typeOptions}
            />
            <InputForm
              label='Локация'
              type='text'
              name='location'
              value={locationName}
              disabled
            />
            <button type='button' className={s.createButton} onClick={handleSubmit} disabled={isSaving}>
              Создать строение
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
