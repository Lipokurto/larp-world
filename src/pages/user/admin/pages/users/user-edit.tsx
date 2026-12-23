import React from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

import { CharForm, PlayerForm, StatusTable } from '../../../components/forms';
import { UserData } from '../../../type';
import { info } from '../../../../../api/user';
import { CreateCharModal } from './create-char-modal/create-char-modal';

import s from './user-edit.module.css';

type Props = {
  status: string,
  initialUserId?: string,
};

export function UserEdit(props: Props): JSX.Element {
  const [userId, setUserId] = React.useState<string>(props.initialUserId || '');
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [userData, setUserData] = React.useState<UserData | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = React.useState<boolean>(false);

  const fetchUserInfo = React.useCallback((innerUserId: string) => {
    const fetchPlayerInfo = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(info, {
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
        }
        setUserData(validResponse);
        setIsLoading(false);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      }
    }

    fetchPlayerInfo();
  }, [userId]);

  React.useEffect(() => {
    if (!props.initialUserId) {
      return;
    }

    setUserId(props.initialUserId);
    fetchUserInfo(props.initialUserId);
  }, [props.initialUserId]);

  const renderAddCharButton = React.useMemo(() => (
    <button
      type='button'
      className={s.addChar}
      onClick={() => setIsModalOpen(true)}
    >
      Добавить персонажа
    </button>
  ), []);

  const renderData = React.useMemo(() => {
    const hasChar = Boolean(userData?.charName.value || userData?.role.value || userData?.locationId.value);
    if (userData) {
      const fullName = [userData.lastName.value, userData.firstName.value, userData.middleName.value]
        .filter(Boolean)
        .join(' ');

      return (
        <div className={s.page}>
          <section className={s.summary}>
            <div className={s.summaryName}>{fullName}</div>
            <div className={s.summaryId}>{userId}</div>
          </section>

          <StatusTable
            vkId={userId}
            playerRequest={userData.playerRequest}
            payment={userData.payment}
            photoCheck={userData.photoCheck}
            isLoading={isLoading}
            status={props.status}
            story={userData.story}
            card
          />

          <PlayerForm
            vkId={userId}
            lastName={userData.lastName}
            firstName={userData.firstName}
            middleName={userData.middleName}
            achivments={userData.achivments}
            isLoading={isLoading}
            isAdmin={props.status === 'ADMIN'}
            onCallback={() => fetchUserInfo(userId)}
            card
          />

          {hasChar ? (
            <CharForm
              vkId={userId}
              charName={userData.charName}
              role={userData.role}
              locationId={userData.locationId}
              isLoading={isLoading}
              isAdmin={props.status === 'ADMIN'}
              card
            />
          ) : renderAddCharButton}
        </div>
      )
    }
  }, [userData, isLoading, userId, renderAddCharButton, props.status, fetchUserInfo]);

  return (
    <>
      {renderData}

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />

      {isModalOpen && (
        <CreateCharModal
          vkId={userId}
          isAdmin={true}
          setIsOpen={setIsModalOpen}
          onCallback={() => fetchUserInfo(userId)}
        />
      )}
    </>
  )
}
