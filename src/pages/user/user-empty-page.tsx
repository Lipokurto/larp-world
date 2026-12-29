import React from 'react';
import { Toaster } from 'react-hot-toast';
import { NavigateFunction, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../redux/hooks';
import vkImage from '../../assets/icons/social/vk.png';
import packImage from '../../assets/icons/pack.png';
import { enterCabinetFromPage } from '../main/cabinet-request-auth';
import { Chapter } from '../../components';

import s from './user.module.scss';

export function UserEmptyPage(): JSX.Element {
  const dispatch = useAppDispatch();
  const navigate: NavigateFunction = useNavigate();
  const location = useLocation();
  const isPay = new URLSearchParams(location.search).get('tab') === 'pay';

  const handleLogin = React.useCallback(async (e: React.MouseEvent) => {
    e.nativeEvent.stopImmediatePropagation();
    await enterCabinetFromPage(dispatch, navigate);
  }, [dispatch, navigate]);

  return (
    <>
      <Chapter chapter='Личный кабинет' />
      <div className={s.unknownContainer}>
        <img src={packImage} alt="pack" />
        <h3>Войдите через ВК</h3>
        {isPay ? (
          <div>Войдите, чтобы увидеть реквизиты</div>
        ) : (
          <div>После входа можно создать кабинет или открыть уже существующий</div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <img src={vkImage} width={50} onClick={handleLogin} alt="vk" />
        </div>
        <div>
          <NavLink to="/player/registration">Памятка по регистрации</NavLink>
        </div>
      </div>

      <Toaster position="bottom-left" reverseOrder={false} />
    </>
  );
}
