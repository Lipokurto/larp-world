import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';

import { editPlayerChar } from '../../../../api/user';
import { InputForm, SelectForm } from '../ui-kit';
import { charNameValidation } from './form-validation';
import { useAppSelector } from '../../../../redux/hooks';

import s from './form.module.scss';

type Item = {
  value: string | number,
  error?: string,
}

export type CharData = {
  charName: Item,
  role: Item,
  locationId: Item,
}

type Props = CharData & {
  vkId: string,
  isLoading: boolean,
  isAdmin?: boolean,
  card?: boolean,
}

export function CharForm(props: Props): JSX.Element {
  const [isEditing, setIsEditing] = React.useState<boolean>(false);
  const [isTouched, setIsTouched] = React.useState<boolean>(false);
  const [charData, setCharData] = React.useState<CharData>({
    charName: { value: props.charName.value, error: props.charName.error },
    role: { value: props.role.value, error: props.role.error },
    locationId: { value: props.locationId.value, error: props.locationId.error },
  });
  const { locations } = useAppSelector((state) => state.appData);

  const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCharData((prevData) => ({
      ...prevData,
      [name]: {
        value: value,
        error: undefined,
      },
    }));
    setIsTouched(true);
  }, [charData]);

  const handleSubmit = React.useCallback(async () => {
    if (!isTouched) {
      setIsEditing(false);

      return undefined;
    }

    const validateCharData = {
      charName: {
        value: charData.charName.value,
        error: charNameValidation(charData.charName.value.toString(), true),
      },
      role: {
        value: charData.role.value,
        error: charNameValidation(charData.role.value.toString(), false),
      },
      locationId: {
        value: charData.locationId.value,
        error: '',
      },
    };

    const checkValidation = Object.values(validateCharData).some(e => e.error);
    if (checkValidation) {
      setCharData(validateCharData);

      return;
    }

    try {
      await axios.post(editPlayerChar, {
        char_name: validateCharData.charName.value,
        role: validateCharData.role.value,
        location_id: validateCharData.locationId.value,
        vk_id: props.vkId,
      });

      toast.success('Данные успешно обновлены');
    } catch (error) {
      toast.error('Что-то пошло не так');
    }

    setIsEditing(false);

    return undefined;
  }, [charData]);

  const renderEditButton = React.useMemo(() => {
    const actionClass = props.card ? s.cardAction : (props.isAdmin ? s.buttonAdmin : s.button);

    return isEditing
      ? <div onClick={handleSubmit} className={actionClass}>Сохранить</div>
      : <div onClick={() => setIsEditing(true)} className={actionClass}>Редактировать</div>;
  }, [isEditing, charData, props.card, props.isAdmin]);

  return (
    <div className={props.card ? `${s.container} ${s.card}` : s.container}>
      <div className={props.card ? s.cardHeader : s.labelContainer}>
        <div className={props.card ? s.cardTitle : s.label}>Персонаж</div>
        <div>{renderEditButton}</div>
      </div>

      <div className={props.card ? s.cardFields : s.inputContainer}>
        <InputForm
          label='Имя'
          type="text"
          name="charName"
          value={charData.charName?.value?.toString() || ''}
          onChange={handleChange}
          disabled={!isEditing}
          error={charData.charName.error}
          isLoading={props.isLoading}
          wide={props.card}
        />

        <InputForm
          label='Роль'
          type="text"
          name="role"
          value={charData.role?.value?.toString() || ''}
          onChange={handleChange}
          disabled={!isEditing}
          error={charData.role.error}
          isLoading={props.isLoading}
          wide={props.card}
        />

        <SelectForm
          label='Локация'
          name='locationId'
          value={charData.locationId?.value?.toString() || ''}
          onSelectChange={handleChange}
          disabled={!isEditing}
          error={charData.locationId.error}
          isLoading={props.isLoading}
          locationsList={locations}
          isAdmin={props.isAdmin}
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