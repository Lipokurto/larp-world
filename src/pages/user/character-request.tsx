import React from 'react';
import toast from 'react-hot-toast';
import Tooltip from 'react-tooltip-lite';

import { api } from '../../api/request';
import { cabinetCharacter } from '../../api/user';
import { useAppSelector } from '../../redux/hooks';

import s from './character-request.module.css';

const CHARACTER_TEXT_PATTERN = /^[А-Яа-яЁё -]+$/;

type CharacterState = {
  game_year: number,
  has_character: boolean,
  character: {
    char_name: string,
    role: string,
    location_id: number | null,
  } | null,
  create_status: string | null,
  change_pending: boolean,
};

type Props = {
  vkId: string,
  onSaved: () => void,
};

function characterTextError(value: string): string | undefined {
  if (!value) {
    return 'Обязательное поле для заполнения';
  }

  if (value.length > 128) {
    return 'Не длиннее 128 символов';
  }

  if (!CHARACTER_TEXT_PATTERN.test(value) || /[ -]$/.test(value)) {
    return 'Допускается только кириллица с пробелами и дефисами, без пробела или дефиса в конце';
  }

  return undefined;
}

export function CharacterRequest(props: Props): JSX.Element | null {
  const { locations, currentGameYear } = useAppSelector((state) => state.appData);
  const [state, setState] = React.useState<CharacterState | null>(null);
  const [mode, setMode] = React.useState<'create' | 'edit' | null>(null);
  const [charName, setCharName] = React.useState('');
  const [role, setRole] = React.useState('');
  const [locationId, setLocationId] = React.useState('');
  const [errors, setErrors] = React.useState<{ charName?: string; role?: string; locationId?: string }>({});
  const [saving, setSaving] = React.useState(false);

  const loadState = React.useCallback(async () => {
    const response = await api.get(cabinetCharacter, { params: { vk_id: props.vkId } });
    setState(response.data);
  }, [props.vkId]);

  React.useEffect(() => {
    loadState().catch(() => {
      toast.error('Не удалось проверить персонажа');
    });
  }, [loadState]);

  const seasonLocations = locations.filter((location) => location.type !== 'SECRET');
  const gameYear = state?.game_year || currentGameYear;
  const createPending = state?.create_status === 'NEW' || state?.create_status === 'IN_PROCESS';
  const initial = state?.character;
  const changed = Boolean(initial) && (
    charName !== (initial?.char_name || '') ||
    role !== (initial?.role || '') ||
    String(locationId) !== String(initial?.location_id || '')
  );

  const openCreate = () => {
    setCharName('');
    setRole('');
    setLocationId('');
    setErrors({});
    setMode('create');
  };

  const openEdit = () => {
    setCharName(initial?.char_name || '');
    setRole(initial?.role || '');
    setLocationId(initial?.location_id ? String(initial.location_id) : '');
    setErrors({});
    setMode('edit');
  };

  const closeModal = () => {
    if (!saving) {
      setMode(null);
    }
  };

  const submit = async () => {
    const nextErrors = {
      charName: characterTextError(charName),
      role: characterTextError(role),
      locationId: locationId ? undefined : 'Выберите локацию',
    };
    setErrors(nextErrors);

    if (nextErrors.charName || nextErrors.role || nextErrors.locationId || !mode) {
      return;
    }

    try {
      setSaving(true);
      await api.post(cabinetCharacter, {
        vk_id: props.vkId,
        action: mode,
        char_name: charName,
        role,
        location_id: Number(locationId),
      });
      setMode(null);
      await loadState();
      props.onSaved();
    } catch (error) {
      toast.error('Не удалось отправить заявку');
    } finally {
      setSaving(false);
    }
  };

  if (!state || !gameYear) {
    return null;
  }

  const editButton = (
    <button
      type='button'
      className={s.actionButton}
      onClick={openEdit}
      disabled={state.change_pending}
    >
      Редактировать персонажа
    </button>
  );

  return (
    <div className={s.block}>
      {state.has_character ? (
        state.change_pending ? (
          <Tooltip
            content='Обрабатываем изменение данных вашего персонажа'
            background='black'
            color='#efe2c4'
            direction='top'
          >
            <span className={s.tooltipWrap}>{editButton}</span>
          </Tooltip>
        ) : editButton
      ) : (
        <>
          <div>Персонаж на сезон {gameYear} год не найден</div>
          {createPending ? (
            <Tooltip
              content='Создаем нового персонажа'
              background='black'
              color='#efe2c4'
              direction='top'
            >
              <span className={s.tooltipWrap}>
                <button
                  type='button'
                  className={s.actionButton}
                  disabled
                >
                  Создать персонажа
                </button>
              </span>
            </Tooltip>
          ) : (
            <button
              type='button'
              className={s.actionButton}
              onClick={openCreate}
            >
              Создать персонажа
            </button>
          )}
        </>
      )}

      {mode && (
        <>
          <div className={s.darkBG} onClick={closeModal} />
          <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='character-request-title'>
            <p className={s.title} id='character-request-title'>
              {mode === 'create' ? 'Создание персонажа' : 'Редактировать персонажа'}
            </p>
            <label className={s.field}>
              Имя персонажа
              <input
                className={s.input}
                value={charName}
                onChange={(event) => setCharName(event.target.value)}
              />
              {errors.charName && <span className={s.error}>{errors.charName}</span>}
            </label>
            <label className={s.field}>
              Роль
              <input
                className={s.input}
                value={role}
                onChange={(event) => setRole(event.target.value)}
              />
              {errors.role && <span className={s.error}>{errors.role}</span>}
            </label>
            <label className={s.field}>
              Локация
              <select
                className={s.input}
                value={locationId}
                onChange={(event) => setLocationId(event.target.value)}
              >
                <option value=''>Выберите локацию</option>
                {seasonLocations.map((location) => (
                  <option key={location.id} value={location.id}>{location.name}</option>
                ))}
              </select>
              {errors.locationId && <span className={s.error}>{errors.locationId}</span>}
            </label>
            <div className={s.actions}>
              <button
                type='button'
                className={s.actionButton}
                onClick={submit}
                disabled={saving || (mode === 'edit' && !changed)}
              >
                {mode === 'create' ? 'Создать' : 'Сохранить'}
              </button>
              <button type='button' className={s.actionButton} onClick={closeModal} disabled={saving}>
                Отмена
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
