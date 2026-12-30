import axios from 'axios';
import toast from 'react-hot-toast';
import { NavigateFunction } from 'react-router-dom';

import { api } from '../../api/request';
import { cabinetRequestSession } from '../../api/user';
import { AppDispatch } from '../../redux/store';
import { loginFailure, loginStart, loginSuccess } from '../../redux/user-slice';
import { getAuthUrl } from '../user/utils/auth-utils';
import { confirmDevAuth } from './dev-user';
import { User } from './type';

export type CabinetSession =
  | { kind: 'form'; vkLink: string }
  | { kind: 'cabinet' }
  | { kind: 'pending' }
  | { kind: 'blocked'; message: string };

const CABINET_RETURN_KEY = 'cabinet-return';

export function rememberCabinetReturn(path: string): void {
  if (path === '/user' || path.startsWith('/user?')) {
    sessionStorage.setItem(CABINET_RETURN_KEY, path);
  }
}

export function cabinetLoginPath(session: CabinetSession, search = ''): string {
  if (session.kind === 'cabinet') {
    const saved = sessionStorage.getItem(CABINET_RETURN_KEY);
    sessionStorage.removeItem(CABINET_RETURN_KEY);

    if (saved === '/user?tab=pay' || new URLSearchParams(search).get('tab') === 'pay') {
      return '/user?tab=pay';
    }

    if (saved === '/user' || saved?.startsWith('/user?')) {
      return saved;
    }

    return '/user';
  }

  if (session.kind === 'pending') {
    return '/?cabinet=pending';
  }

  if (session.kind === 'form') {
    return '/?cabinet=request';
  }

  return '/';
}

export async function readCabinetSession(user: User): Promise<CabinetSession> {
  try {
    const response = await api.post(cabinetRequestSession, {}, { tokenInBody: true });

    if (response.data.state === 'user') {
      return { kind: 'cabinet' };
    }

    if (response.data.state === 'pending') {
      return { kind: 'pending' };
    }

    return {
      kind: 'form',
      vkLink: response.data.vk_link || user.href,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return {
        kind: 'blocked',
        message: error.response?.data?.message || 'Не удалось проверить вход через ВК',
      };
    }

    return { kind: 'blocked', message: 'Не удалось проверить вход через ВК' };
  }
}

export async function enterCabinetFromPage(
  dispatch: AppDispatch,
  navigate: NavigateFunction,
  currentUser?: User | null,
): Promise<void> {
  try {
    rememberCabinetReturn(`${window.location.pathname}${window.location.search}`);

    if (currentUser?.accessToken) {
      const session = await readCabinetSession(currentUser);

      if (session.kind === 'blocked') {
        toast.error(session.message);
        navigate('/');
        return;
      }

      navigate(cabinetLoginPath(session, window.location.search));
      return;
    }

    dispatch(loginStart());

    if (process.env.REACT_APP_NEW === 'prod') {
      const clientId = process.env.REACT_APP_VK_ID;
      const redirectUri = `${window.location.origin}/auth/callback`;
      const authUrl = await getAuthUrl(clientId, redirectUri, 'offline');
      window.location.href = authUrl;
      return;
    }

    const user = await confirmDevAuth();
    dispatch(loginSuccess(user));
    const session = await readCabinetSession(user);

    if (session.kind === 'blocked') {
      toast.error(session.message);
      navigate('/');
      return;
    }

    navigate(cabinetLoginPath(session, window.location.search));
  } catch (error: any) {
    dispatch(loginFailure(error.message));
    toast.error('Ошибка авторизации');
  }
}
