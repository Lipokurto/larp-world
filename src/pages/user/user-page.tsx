import React from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { NavigateFunction, NavLink, useNavigate } from 'react-router-dom';

import { CharForm, PlayerForm, StatusTable } from './components/forms';
import { info } from '../../api/user';
import { UserData } from './type';
import { AdminSelector } from './admin';
import { CaptainSelector } from './captain';
import exitImage from '../../assets/icons/social/exit.png';
import { useAppDispatch } from '../../redux/hooks';
import { logout } from '../../redux/user-slice';
import { RegionalSelector } from './regional';
import { Chapter } from '../../components';

import s from './user.module.scss';

type Props = {
  vkId: string,
}

export function UserPage(props: Props): JSX.Element {
  const [userData, setUserData] = React.useState<UserData | undefined>(undefined);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const dispatch = useAppDispatch();
  const navigate: NavigateFunction = useNavigate();

  const fetchPlayerInfo = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(info, {
        params: { vk_id: props.vkId },
      });
      const validResponse = {
        lastName: { value: response.data.last_name, error: undefined },
        firstName: { value: response.data.first_name, error: undefined },
        middleName: { value: response.data.mid_name, error: undefined },
        charName: { value: response.data?.char_name, error: undefined },
        role: { value: response.data?.role, error: undefined },
        locationId: { value: response.data?.location_id, error: undefined },
        playerRequest: response.data.player_request,
        payment: response.data.payment,
        photoCheck: response.data.photo_check?.toString() || '0',
        status: response.data.status,
        story: response.data.story_link,
        achivments: response.data.achivments || [],
      }
      setUserData(validResponse);
      setIsLoading(false);
    } catch (err) {
      toast.error('Пользователь не найден');
    }
  }

  React.useEffect(() => {
    fetchPlayerInfo();
  }, [props]);

const handleLogout = React.useCallback(() => {
  dispatch(logout());
  navigate('/')
}, []);

const renderEmptyChar = React.useMemo(() => {
  return (
    <div className={s.unknownContainer}>
      <h3>Персонаж не найден</h3>
      <div>Чтобы создать персонажа пройдите <NavLink to='/player/registration'>регистрацию</NavLink></div>
    </div>
  );
}, []);

const renderElement = React.useMemo(() => {
  if (userData) {
    if (userData.status === 'ADMIN' || userData.status === 'QUEST') {
      return <AdminSelector status={userData.status} />;
    }

    if (userData.status === 'REGIONAL') {
      return (
        <RegionalSelector
          userData={userData}
          vkId={props.vkId}
          isLoading={isLoading}
          onCallback={fetchPlayerInfo}
        />
      )
    }

    if (userData.status === 'CAPTAIN') {
      return (
        <CaptainSelector
          userData={userData}
          vkId={props.vkId}
          isLoading={isLoading}
          onCallback={fetchPlayerInfo}
        />
      )
    }

    return (
      <div className={s.formContainer}>
        <PlayerForm
          vkId={props.vkId}
          lastName={userData.lastName}
          firstName={userData.firstName}
          middleName={userData.middleName}
          isLoading={isLoading}
          achivments={userData.achivments}
          onCallback={fetchPlayerInfo}
        />

        {userData.locationId.value ? (
          <CharForm
            vkId={props.vkId}
            charName={userData.charName}
            role={userData.role}
            locationId={userData.locationId}
            isLoading={isLoading}
          />
        ) : renderEmptyChar}

        <StatusTable
          vkId={props.vkId}
          playerRequest={userData.playerRequest}
          payment={userData.payment}
          photoCheck={userData.photoCheck}
          story={userData.story}
          isLoading={isLoading}
          status={userData.status}
        />
      </div>
    )
  }

  return (
    <div className={s.unknownContainer}>
      <h3>Вы не зарегистрированы</h3>
      <div>Чтобы разблокировать свой личный кабинет пройдите <NavLink to='/player/registration'>регистрацию</NavLink></div>
    </div>
  );
}, [userData, props, isLoading]);

  return (
  <>
    <Chapter chapter='Личный кабинет' />
    <div className={s.loginContainer}>
      {userData && (
        <div className={s.loginName}>
          Вы вошли как, {[userData.lastName.value, userData.firstName.value, userData.middleName.value].filter(Boolean).join(' ')}
        </div>
      )}
      <img src={exitImage} width={30} onClick={handleLogout} alt='Выйти' />
    </div>

    {renderElement}

    <Toaster
      position="bottom-left"
      reverseOrder={false}
    />
  </>
  )
}
