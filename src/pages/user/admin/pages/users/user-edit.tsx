import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import Tooltip from 'react-tooltip-lite';

import { UserData } from '../../../type';
import { api } from '../../../../../api/request';
import {
  achivmentDelete,
  achivmentsEdit,
  editPlayer,
  editPlayerChar,
  editPlayerStatus,
  info,
} from '../../../../../api/user';
import { updateUserRole } from '../../../../../api/tasks';
import { InputForm, SelectForm, SelectAchivmentForm } from '../../../components/ui-kit';
import { SelectStatusForm } from '../../../components/ui-kit/select-status-form';
import { charNameValidation, nameValidation } from '../../../components/forms/form-validation';
import { AchivmentModal } from '../../../components/forms/achivment-modal/achivment-modal';
import { AchivmentItem } from '../../../../../redux/app-data-slice';
import { useAppSelector } from '../../../../../redux/hooks';
import { getLocationNameById } from '../../../utils/get-location-name-by-id';
import { CreateCharModal } from './create-char-modal/create-char-modal';

import s from './user-edit.module.css';

type Props = {
  status: string,
  initialUserId?: string,
};

type Draft = {
  lastName: string,
  firstName: string,
  middleName: string,
  charName: string,
  role: string,
  locationId: string,
  playerRequest: string,
  payment: string,
  photoCheck: string,
  story: string,
  userStatus: string,
};

type DraftErrors = {
  lastName?: string,
  firstName?: string,
  middleName?: string,
  charName?: string,
  role?: string,
};

function createDraft(userData: UserData): Draft {
  return {
    lastName: userData.lastName.value || '',
    firstName: userData.firstName.value || '',
    middleName: userData.middleName.value || '',
    charName: userData.charName.value?.toString() || '',
    role: userData.role.value?.toString() || '',
    locationId: userData.locationId.value?.toString() || '',
    playerRequest: userData.playerRequest ? '1' : '0',
    payment: userData.payment?.toString() || '',
    photoCheck: userData.photoCheck?.toString() || '0',
    story: userData.story || '',
    userStatus: userData.status || 'PLAYER',
  };
}

const USER_STATUS_OPTIONS = [
  { id: 'PLAYER', label: 'Игрок' },
  { id: 'CAPTAIN', label: 'Капитан' },
  { id: 'REGIONAL', label: 'Регионал' },
  { id: 'QUEST', label: 'Квест' },
  { id: 'IGROTECH', label: 'Игротех' },
  { id: 'ADMIN', label: 'Админ' },
];

function statusLabel(status: string): string {
  return USER_STATUS_OPTIONS.find((item) => item.id === status)?.label || status;
}

function photoLabel(value: string): string {
  if (value === '0.5') {
    return 'Условно';
  }

  if (value === '1') {
    return 'Есть';
  }

  return 'Нет';
}

export function UserEdit(props: Props): JSX.Element {
  const [userId, setUserId] = React.useState<string>(props.initialUserId || '');
  const [userData, setUserData] = React.useState<UserData | undefined>(undefined);
  const [draft, setDraft] = React.useState<Draft | undefined>(undefined);
  const [errors, setErrors] = React.useState<DraftErrors>({});
  const [isEditing, setIsEditing] = React.useState<boolean>(false);
  const [isSaving, setIsSaving] = React.useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = React.useState<boolean>(false);
  const [achivmentId, setAchivmentId] = React.useState<string>('0');
  const [activeAchivment, setActiveAchivment] = React.useState<AchivmentItem | null>(null);
  const { achivments, locations } = useAppSelector((state) => state.appData);
  const { user } = useAppSelector((state) => state.user);
  const isAdmin = props.status === 'ADMIN';
  const locationName = getLocationNameById(Number(isEditing ? draft?.locationId : userData?.locationId.value));

  const fetchUserInfo = React.useCallback(async (innerUserId: string, keepDraft = false) => {
    try {
      const response = await api.get(info, {
        params: { vk_id: innerUserId },
      });
      const validResponse: UserData = {
        lastName: { value: response.data.last_name, error: undefined },
        firstName: { value: response.data.first_name, error: undefined },
        middleName: { value: response.data.mid_name, error: undefined },
        playerRequest: response.data.player_request,
        payment: response.data.payment,
        photoCheck: response.data.photo_check,
        status: response.data.status,
        story: response.data.story_link,
        achivments: response.data.achivments || [],
        charName: { value: response.data.char_name, error: undefined },
        role: { value: response.data.role, error: undefined },
        locationId: { value: response.data.location_id, error: undefined },
      };

      setUserData(validResponse);

      if (!keepDraft) {
        setDraft(createDraft(validResponse));
      }
    } catch (err) {
      toast.error('Ошибка при получении данных');
    }
  }, []);

  React.useEffect(() => {
    if (!props.initialUserId) {
      return;
    }

    setUserId(props.initialUserId);
    setIsEditing(false);
    fetchUserInfo(props.initialUserId);
  }, [props.initialUserId, fetchUserInfo]);

  const handleDraftChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setDraft((prev) => prev ? { ...prev, [name]: value } : prev);
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const handleEdit = React.useCallback(() => {
    if (!userData) {
      return;
    }

    setDraft(createDraft(userData));
    setErrors({});
    setAchivmentId('0');
    setIsEditing(true);
  }, [userData]);

  const handleSave = React.useCallback(async () => {
    if (!userData || !draft) {
      return;
    }

    const nextErrors: DraftErrors = {};

    if (isAdmin) {
      nextErrors.lastName = nameValidation(draft.lastName, true);
      nextErrors.firstName = nameValidation(draft.firstName, true);
      nextErrors.middleName = nameValidation(draft.middleName, false);
    }

    const hasChar = Boolean(userData.charName.value || userData.role.value || userData.locationId.value);

    if (hasChar) {
      nextErrors.charName = charNameValidation(draft.charName, true);
      nextErrors.role = charNameValidation(draft.role, false);
    }

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const current = createDraft(userData);
    const playerChanged = isAdmin && (
      draft.lastName !== current.lastName ||
      draft.firstName !== current.firstName ||
      draft.middleName !== current.middleName
    );
    const charChanged = hasChar && (
      draft.charName !== current.charName ||
      draft.role !== current.role ||
      draft.locationId !== current.locationId
    );
    const statusChanged = (
      draft.story !== current.story ||
      (isAdmin && (
        draft.playerRequest !== current.playerRequest ||
        draft.payment !== current.payment ||
        draft.photoCheck !== current.photoCheck
      ))
    );
    const roleChanged = isAdmin && draft.userStatus !== current.userStatus;

    if (!playerChanged && !charChanged && !statusChanged && !roleChanged) {
      setIsEditing(false);
      return;
    }

    try {
      setIsSaving(true);

      if (playerChanged) {
        await api.post(editPlayer, {
          last_name: draft.lastName,
          first_name: draft.firstName,
          mid_name: draft.middleName,
          vk_id: userId,
        });
      }

      if (charChanged) {
        await api.post(editPlayerChar, {
          char_name: draft.charName,
          role: draft.role,
          location_id: draft.locationId,
          vk_id: userId,
        });
      }

      if (statusChanged) {
        await api.post(editPlayerStatus, {
          player_request: isAdmin ? draft.playerRequest : current.playerRequest,
          payment: isAdmin ? draft.payment : current.payment,
          photo_check: isAdmin ? draft.photoCheck : current.photoCheck,
          story_link: draft.story,
          vk_id: userId,
        });
      }

      if (roleChanged && user?.id) {
        await updateUserRole(user.id, userId, draft.userStatus);
      }

      toast.success('Данные успешно обновлены');
      await fetchUserInfo(userId);
      setIsEditing(false);
    } catch (error) {
      toast.error('Что-то пошло не так');
    } finally {
      setIsSaving(false);
    }
  }, [draft, fetchUserInfo, isAdmin, user, userData, userId]);

  const refreshAchivments = React.useCallback(async () => {
    await fetchUserInfo(userId, true);
  }, [fetchUserInfo, userId]);

  const handleAchivmentAdd = React.useCallback(async () => {
    if (achivmentId === '0') {
      return;
    }

    try {
      await api.post(achivmentsEdit, {
        vk_id: userId,
        achivment_id: achivmentId,
      });
      setAchivmentId('0');
      toast.success('Достижение успешно добавлено');
      await refreshAchivments();
    } catch (error) {
      toast.error('Что-то пошло не так');
    }
  }, [achivmentId, refreshAchivments, userId]);

  const handleAchivmentDelete = React.useCallback(async (e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      await api.delete(achivmentDelete, {
        data: {
          vk_id: userId,
          achivment_id: e.currentTarget.value,
        },
      });
      toast.success('Достижение успешно удалено');
      await refreshAchivments();
    } catch (error) {
      toast.error('Что-то пошло не так');
    }
  }, [refreshAchivments, userId]);

  if (!userData || !draft) {
    return (
      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    );
  }

  const fullName = [userData.lastName.value, userData.firstName.value, userData.middleName.value]
    .filter(Boolean)
    .join(' ');
  const hasChar = Boolean(userData.charName.value || userData.role.value || userData.locationId.value);
  const currentAchivments = achivments.filter((item) => (
    userData.achivments.some((owned: any) => owned.achivment_id === item.id)
  ));

  return (
    <>
      <div className={s.page}>
        <section className={s.card}>
          <div className={s.identity}>
          <div className={s.header}>
            <div>
              <div className={s.title}>{isEditing && isAdmin ? 'Игрок' : fullName}</div>
              <div className={s.id}>{userId}</div>
            </div>
            <button
              type='button'
              className={s.action}
              onClick={isEditing ? handleSave : handleEdit}
              disabled={isSaving}
            >
              {isEditing ? 'Сохранить' : 'Редактировать'}
            </button>
          </div>

          {isEditing && isAdmin && (
            <div className={s.fields}>
              <InputForm
                label='Фамилия'
                type='text'
                name='lastName'
                value={draft.lastName}
                onChange={handleDraftChange}
                error={errors.lastName}
                wide
              />
              <InputForm
                label='Имя'
                type='text'
                name='firstName'
                value={draft.firstName}
                onChange={handleDraftChange}
                error={errors.firstName}
                wide
              />
              <InputForm
                label='Отчество (необязательно)'
                type='text'
                name='middleName'
                value={draft.middleName}
                onChange={handleDraftChange}
                error={errors.middleName}
                wide
              />
            </div>
          )}
          </div>

          {hasChar && !isEditing && (
            <div className={s.meta}>
              <div className={s.metaLabel}>Персонаж</div>
              <div>{userData.charName.value || '—'}</div>
              <div className={s.metaLabel}>Роль</div>
              <div>{userData.role.value || '—'}</div>
              <div className={s.metaLabel}>Локация</div>
              <div>{locationName}</div>
            </div>
          )}

          {hasChar && isEditing && (
            <div className={s.fields}>
              <InputForm
                label='Персонаж'
                type='text'
                name='charName'
                value={draft.charName}
                onChange={handleDraftChange}
                error={errors.charName}
                wide
              />
              <InputForm
                label='Роль'
                type='text'
                name='role'
                value={draft.role}
                onChange={handleDraftChange}
                error={errors.role}
                wide
              />
              <SelectForm
                label='Локация'
                name='locationId'
                value={draft.locationId}
                onSelectChange={handleDraftChange}
                locationsList={locations}
                isAdmin={isAdmin}
                wide
              />
            </div>
          )}

          {!hasChar && (
            <button
              type='button'
              className={`${s.action} ${s.addChar}`}
              onClick={() => setIsModalOpen(true)}
            >
              Добавить персонажа
            </button>
          )}

          <div className={s.achievements}>
            <div className={s.sectionLabel}>Достижения</div>
            {currentAchivments.length === 0 && <div className={s.muted}>Нет</div>}
            <div className={s.achievementList}>
              {currentAchivments.map((item) => (
                <Tooltip
                  key={item.id}
                  content={(
                    <div>
                      <div className={s.tooltipTitle}>{item.label}</div>
                      <div>{item.about}</div>
                    </div>
                  )}
                  background='black'
                  color='#efe2c4'
                  direction='top'
                >
                  <div className={s.achievementItem}>
                    <img
                      src={item.img}
                      alt={item.label}
                      className={s.achievementIcon}
                      onClick={() => setActiveAchivment(item)}
                    />
                    {isEditing && isAdmin && (
                      <button
                        type='button'
                        className={s.remove}
                        value={item.id}
                        onClick={handleAchivmentDelete}
                      >
                        Убрать
                      </button>
                    )}
                  </div>
                </Tooltip>
              ))}
            </div>

            {isEditing && isAdmin && (
              <div className={s.addAchievement}>
                <SelectAchivmentForm
                  label='Добавить достижение'
                  name='achivmentId'
                  value={achivmentId}
                  onSelectChange={(e) => setAchivmentId(e.target.value)}
                  wide
                  options={(
                    <>
                      <option disabled value='0' hidden>Выберите достижение</option>
                      {achivments.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
                    </>
                  )}
                />
                <button type='button' className={s.action} onClick={handleAchivmentAdd}>
                  Добавить
                </button>
              </div>
            )}
          </div>

          <div className={s.participation}>
          {!isEditing && (
            <div className={s.marks}>
              {isAdmin && (
                <div className={s.mark}>
                  <span>Статус</span>
                  <strong>{statusLabel(userData.status)}</strong>
                </div>
              )}
              <div className={s.mark}>
                <span>Заявка</span>
                <strong>{userData.playerRequest ? 'Есть' : 'Нет'}</strong>
              </div>
              <div className={s.mark}>
                <span>Фотодопуск</span>
                <strong>{photoLabel(userData.photoCheck?.toString() || '0')}</strong>
              </div>
              <div className={s.mark}>
                <span>Взнос</span>
                <strong>{userData.payment?.toString() || 'Нет'}</strong>
              </div>
              <div className={s.mark}>
                <Tooltip
                  content='Краткая биография персонажа до начала мероприятия'
                  background='black'
                  color='#efe2c4'
                  direction='top'
                >
                  <span className={s.hint}>Квента</span>
                </Tooltip>
                {userData.story
                  ? <a href={userData.story} target='_blank' rel='noreferrer'>Открыть</a>
                  : <strong>Нет</strong>}
              </div>
            </div>
          )}

          {isEditing && (
            <div className={s.fields}>
              {isAdmin && (
                <label className={s.statusField}>
                  Статус
                  <select
                    className={s.statusSelect}
                    name='userStatus'
                    value={draft.userStatus}
                    onChange={handleDraftChange}
                  >
                    {USER_STATUS_OPTIONS.map((item) => (
                      <option key={item.id} value={item.id}>{item.label}</option>
                    ))}
                  </select>
                </label>
              )}
              <SelectStatusForm
                label='Заявка'
                name='playerRequest'
                value={draft.playerRequest}
                onSelectChange={handleDraftChange}
                disabled={!isAdmin}
                isLoading={false}
                wide
              />
              <InputForm
                label='Взнос'
                type='number'
                name='payment'
                value={draft.payment}
                onChange={handleDraftChange}
                disabled={!isAdmin}
                wide
              />
              <SelectStatusForm
                label='Фотодопуск'
                name='photoCheck'
                value={draft.photoCheck}
                onSelectChange={handleDraftChange}
                disabled={!isAdmin}
                isLoading={false}
                isFloat
                wide
              />
              <Tooltip
                content='Краткая биография персонажа до начала мероприятия'
                background='black'
                color='#efe2c4'
                direction='top'
              >
                <div>
                  <InputForm
                    label='Квента'
                    type='text'
                    name='story'
                    value={draft.story}
                    onChange={handleDraftChange}
                    wide
                  />
                </div>
              </Tooltip>
            </div>
          )}
          </div>
        </section>
      </div>

      {activeAchivment && (
        <AchivmentModal
          item={activeAchivment}
          setIsOpen={() => setActiveAchivment(null)}
        />
      )}

      {isModalOpen && (
        <CreateCharModal
          vkId={userId}
          isAdmin={true}
          setIsOpen={setIsModalOpen}
          onCallback={() => fetchUserInfo(userId)}
        />
      )}

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  );
}
