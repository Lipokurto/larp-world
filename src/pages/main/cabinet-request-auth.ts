import axios from 'axios';

import { cabinetRequestSession } from '../../api/user';
import { User } from './type';

export type CabinetSession =
  | { kind: 'form'; vkLink: string }
  | { kind: 'cabinet' }
  | { kind: 'pending' }
  | { kind: 'blocked'; message: string };

const CABINET_RETURN_KEY = 'cabinet-return';

export function rememberCabinetReturn(path: string): void {
  if (path === '/user?tab=pay') {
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
    const response = await axios.post(cabinetRequestSession, {
      access_token: user.accessToken,
    });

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
