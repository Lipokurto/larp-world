import axios from 'axios';

import { cabinetRequestSession } from '../../api/user';
import { User } from './type';

const CABINET_REQUEST_INTENT = 'darkAgesCabinetRequest';

export type CabinetSession =
  | { kind: 'form'; vkLink: string }
  | { kind: 'cabinet' }
  | { kind: 'blocked'; message: string };

export function markCabinetRequestIntent(): void {
  sessionStorage.setItem(CABINET_REQUEST_INTENT, '1');
}

export function clearCabinetRequestIntent(): void {
  sessionStorage.removeItem(CABINET_REQUEST_INTENT);
}

export function takeCabinetRequestIntent(): boolean {
  const pending = sessionStorage.getItem(CABINET_REQUEST_INTENT) === '1';
  clearCabinetRequestIntent();
  return pending;
}

export async function readCabinetSession(user: User): Promise<CabinetSession> {
  try {
    const response = await axios.post(cabinetRequestSession, {
      access_token: user.accessToken,
    });

    return {
      kind: 'form',
      vkLink: response.data.vk_link || user.href,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message || 'Не удалось проверить вход через ВК';

      if (error.response?.status === 409 && message.includes('пользователь')) {
        return { kind: 'cabinet' };
      }

      return { kind: 'blocked', message };
    }

    return { kind: 'blocked', message: 'Не удалось проверить вход через ВК' };
  }
}
