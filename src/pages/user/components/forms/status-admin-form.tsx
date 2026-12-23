import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';

import { editPlayerStatus } from '../../../../api/user';
import { InputForm } from '../ui-kit';
import { SelectStatusForm } from '../ui-kit/select-status-form';

import s from './form.module.scss';

type Item = {
  value: string,
  error?: string,
}

type statusData = {
  playerRequest: Item,
  payment: Item,
  photoCheck: Item,
  story: Item,
}

type Props = statusData & {
  vkId: string,
  isLoading: boolean,
  status: string,
  card?: boolean,
}

export function StatusAdminForm(props: Props): JSX.Element {
  const [isEditing, setIsEditing] = React.useState<boolean>(false);
  const [isTouched, setIsTouched] = React.useState<boolean>(false);
  const [statusData, setStatusData] = React.useState<statusData>({
    playerRequest: { value: props.playerRequest.value, error: props.playerRequest.error },
    payment: { value: props.payment.value, error: props.payment.error },
    photoCheck: { value: props.photoCheck.value, error: props.photoCheck.error },
    story: { value: props.story.value, error: props.story.error },
  });

  const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setStatusData((prevData) => ({
      ...prevData,
      [name]: {
        value: value,
        error: undefined,
      },
    }));
    setIsTouched(true);
  }, [statusData]);

  const handleSubmit = React.useCallback(async () => {
    if (!isTouched) {
      setIsEditing(false);

      return undefined;
    }

    const validateCharData = {
      playerRequest: {
        value: statusData.playerRequest.value,
        error: '',
      },
      payment: {
        value: statusData.payment.value,
        error: '',
      },
      photoCheck: {
        value: statusData.photoCheck.value,
        error: '',
      },
    };

    try {
      await axios.post(editPlayerStatus, {
        player_request: validateCharData.playerRequest.value,
        payment: validateCharData.payment.value,
        photo_check: validateCharData.photoCheck.value,
        story_link: statusData.story.value,
        vk_id: props.vkId,
      });

      toast.success('Данные успешно обновлены');
    } catch (error) {
      toast.error('Что-то пошло не так');
      }

    setIsEditing(false);

    return undefined;
  }, [statusData]);

  const renderEditButton = React.useMemo(() => {
    const actionClass = props.card ? s.cardAction : s.buttonAdmin;

    return isEditing
      ? <div onClick={handleSubmit} className={actionClass}>Сохранить</div>
      : <div onClick={() => setIsEditing(true)} className={actionClass}>Редактировать</div>;
  }, [isEditing, statusData, props.card]);

  return (
    <div className={props.card ? `${s.container} ${s.card}` : s.container}>
      <div className={props.card ? s.cardHeader : s.labelContainer}>
        <div className={props.card ? s.cardTitle : s.label}>Статус</div>
        <div>{renderEditButton}</div>
      </div>

      <div className={props.card ? s.cardFields : s.inputContainer}>
        <SelectStatusForm
          label='Заявка'
          name="playerRequest"
          value={statusData.playerRequest.value}
          onSelectChange={handleChange}
          disabled={!isEditing || props.status !== 'ADMIN'}
          error={statusData.playerRequest.error}
          isLoading={props.isLoading}
          wide={props.card}
        />

        <InputForm
          label='Взнос'
          type="number"
          name="payment"
          value={statusData.payment.value}
          onChange={handleChange}
          disabled={!isEditing || props.status !== 'ADMIN'}
          error={statusData.payment.error}
          isLoading={props.isLoading}
          wide={props.card}
        />

        <InputForm
          label='История ссылка'
          type="string"
          name="story"
          value={statusData.story.value}
          onChange={handleChange}
          disabled={!isEditing}
          error={statusData.story.error}
          isLoading={props.isLoading}
          wide={props.card}
        />

        <SelectStatusForm
          label='Фотодопуск'
          name='photoCheck'
          value={statusData.photoCheck.value?.toString()}
          onSelectChange={handleChange}
          disabled={!isEditing || props.status !== 'ADMIN'}
          error={statusData.photoCheck.error}
          isLoading={props.isLoading}
          isFloat
          wide={props.card}
        />
      </div>

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </div>
  );
}