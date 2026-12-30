import React from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';

import { loginSuccess, loginFailure } from '../../redux/user-slice';
import { exchangeCodeForToken } from '../user/utils/auth-utils';
import { cabinetLoginPath, readCabinetSession } from './cabinet-request-auth';
import { isCurrentLoginWindow, isLoginWindowState, reportLoginWindowResult } from '../../auth/login-window';
import { userFromTokens } from '../../auth/tokens';

export function AuthCallback(): JSX.Element {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [windowMessage, setWindowMessage] = React.useState('');

  React.useEffect(() => {
    const redirectUri = `${window.location.origin}/auth/callback`;

    const handleLoginWindow = async (state: string, code: string | null, deviceId: string | null) => {
      if (!isCurrentLoginWindow(state)) {
        setWindowMessage('Это окно входа устарело. Закройте его и нажмите «Войти через ВК» на странице сайта ещё раз.');
        return;
      }

      try {
        if (!code) {
          throw new Error('Код авторизации не получен');
        }

        const tokens = await exchangeCodeForToken(code, redirectUri, deviceId);
        reportLoginWindowResult(state, userFromTokens(tokens, deviceId || ''));
        setWindowMessage('Вход выполнен. Закройте это окно и вернитесь на страницу сайта.');
      } catch (error) {
        reportLoginWindowResult(state);
        setWindowMessage('Не удалось войти через ВК. Закройте это окно и попробуйте ещё раз.');
      }

      window.close();
    };

    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const deviceId = urlParams.get('device_id');
      const code = urlParams.get('code');
      const state = urlParams.get('state');

      if (isLoginWindowState(state)) {
        await handleLoginWindow(state, code, deviceId);
        return;
      }

      if (!code) {
        dispatch(loginFailure('Код авторизации не получен'));
        toast.error('Ошибка авторизации: код не получен');
        navigate('/');
        return;
      }

      try {
        const userResponse = await exchangeCodeForToken(code, redirectUri, deviceId);

        if (userResponse.data?.error) {
          throw new Error(userResponse.data?.error.error_msg);
        }

        const userData = userFromTokens(userResponse, deviceId || '');
        dispatch(loginSuccess(userData));
        toast.success('Авторизация успешна');

        const session = await readCabinetSession(userData);

        if (session.kind === 'blocked') {
          toast.error(session.message);
          navigate('/');
          return;
        }

        navigate(cabinetLoginPath(session));
      } catch (error: any) {
        dispatch(loginFailure(error.message));
        toast.error(`Ошибка авторизации: ${error.message}`);
        navigate('/');
      }
    };

    handleCallback();
  }, [dispatch, navigate]);

  return <div>{windowMessage || 'Авторизация...'}</div>;
}
