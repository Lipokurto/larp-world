import React from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { NavigateFunction, NavLink, useNavigate } from 'react-router-dom';

import { cabinetDelete, info } from '../../api/user';
import { CabinetDelete } from './cabinet-delete';
import { clearCabinetMissing, markCabinetMissing } from './utils/cabinet-missing';
import { UserData } from './type';
import { AdminSelector } from './admin';
import { CaptainSelector } from './captain';
import { PlayerCard } from './player-card';
import exitImage from '../../assets/icons/social/exit.png';
import { useAppDispatch } from '../../redux/hooks';
import { logout } from '../../redux/user-slice';
import { RegionalSelector } from './regional';
import { Chapter } from '../../components';
import { TableLoader } from './components/ui-kit';
import { CabinetShell } from './cabinet-shell';
import { PlayerCabinet } from './player-cabinet';
import { canSeeTaskBoard, TaskBoard } from './tasks';

import s from './user.module.scss';

type Props = {
  vkId: string,
}

export function UserPage(props: Props): JSX.Element {
  const [userData, setUserData] = React.useState<UserData | undefined>(undefined);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [deletePending, setDeletePending] = React.useState<boolean>(false);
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
        characterHistory: (response.data.character_history || []).map((item: any) => ({
          gameYear: item.game_year,
          charName: item.char_name || '',
          role: item.role || '',
          locationId: item.location_id ?? null,
          playerRequest: Boolean(item.player_request),
          payment: item.payment?.toString() || '',
          photoCheck: item.photo_check?.toString() || '0',
          story: item.story_link || '',
        })),
      }
      setUserData(validResponse);
      clearCabinetMissing();
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        markCabinetMissing();
      }
      toast.error('Пользователь не найден');
    }
  }

  React.useEffect(() => {
    fetchPlayerInfo();
  }, [props]);

  React.useEffect(() => {
    const loadDeleteState = async () => {
      try {
        const response = await axios.get(cabinetDelete, { params: { vk_id: props.vkId } });
        setDeletePending(Boolean(response.data?.pending));
      } catch (error) {
        setDeletePending(false);
      }
    };

    loadDeleteState();
  }, [props.vkId]);

const handleLogout = React.useCallback(() => {
  dispatch(logout());
  navigate('/')
}, []);

const renderCabinet = React.useMemo(() => {
  if (!userData) {
    return null;
  }

  if (userData.status === 'ADMIN' || userData.status === 'QUEST') {
    return <AdminSelector status={userData.status} vkId={props.vkId} />;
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

  if (canSeeTaskBoard(userData.status)) {
    return <PlayerCabinet userData={userData} vkId={props.vkId} onSaved={fetchPlayerInfo} />;
  }

  return (
    <PlayerCard userData={userData} vkId={props.vkId} onSaved={fetchPlayerInfo} />
  )
}, [userData, props, isLoading]);

const renderElement = React.useMemo(() => {
  if (isLoading && !userData) {
    return <TableLoader />;
  }

  if (userData && renderCabinet) {
    if (canSeeTaskBoard(userData.status)) {
      return (
        <CabinetShell
          cabinet={renderCabinet}
          board={<TaskBoard status={userData.status} vkId={props.vkId} />}
        />
      );
    }

    return renderCabinet;
  }

  return (
    <div className={s.unknownContainer}>
      <h3>Вы не зарегистрированы</h3>
      <div>Чтобы разблокировать свой личный кабинет пройдите <NavLink to='/player/registration'>регистрацию</NavLink></div>
    </div>
  );
}, [userData, props, isLoading, renderCabinet]);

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

    {userData?.status === 'PLAYER' && (
      <CabinetDelete
        vkId={props.vkId}
        pending={deletePending}
        onPending={() => setDeletePending(true)}
      />
    )}

    <Toaster
      position="bottom-left"
      reverseOrder={false}
    />
  </>
  )
}
