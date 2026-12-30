import axios from 'axios';

import { User } from '../pages/main/type';
import { store } from '../redux/store';
import { refreshRejected, refreshUnanswered, tokensRefreshed } from '../redux/user-slice';

const refreshUrl = `${process.env.REACT_APP_HOST}/auth/vk/refresh`;
const EXPIRY_MARGIN_MS = 30 * 1000;

export type VkTokenResponse = {
  access_token: string,
  refresh_token?: string,
  expires_in?: number,
  device_id?: string,
  user_id: string | number,
};

type RefreshOutcome = 'refreshed' | 'rejected' | 'unavailable';

let activeRefresh: { refreshToken: string, promise: Promise<RefreshOutcome> } | null = null;

function expiryTime(expiresIn?: number): number | undefined {
  const seconds = Number(expiresIn);
  return seconds > 0 ? Date.now() + seconds * 1000 : undefined;
}

export function userFromTokens(data: VkTokenResponse, callbackDeviceId: string): User {
  return {
    id: String(data.user_id),
    href: `https://vk.com/id${data.user_id}`,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    deviceId: data.device_id || callbackDeviceId,
    expiresAt: expiryTime(data.expires_in),
  };
}

export function currentUser(): User | null {
  return store.getState().user.user;
}

// Axios keeps the sent headers and body on the error, and callers may log it.
export function removeTokensFromError(error: unknown): void {
  if (axios.isAxiosError(error) && error.config) {
    error.config.headers?.delete('Authorization');
    error.config.data = undefined;
  }
}

async function exchangeRefreshToken(refreshToken: string, deviceId: string): Promise<RefreshOutcome> {
  try {
    const { data } = await axios.post<VkTokenResponse>(refreshUrl, {
      refresh_token: refreshToken,
      device_id: deviceId,
    });

    if (!data?.access_token) {
      store.dispatch(refreshRejected(refreshToken));
      return 'rejected';
    }

    store.dispatch(tokensRefreshed({
      usedRefreshToken: refreshToken,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: expiryTime(data.expires_in),
    }));

    return 'refreshed';
  } catch (error) {
    removeTokensFromError(error);
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;

    if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) {
      store.dispatch(refreshRejected(refreshToken));
      return 'rejected';
    }

    store.dispatch(refreshUnanswered(refreshToken));
    return 'unavailable';
  }
}

// VK cancels the whole session when a refresh token is used twice, so parallel callers share one exchange.
export function refreshTokens(requestedByUser = false): Promise<RefreshOutcome> {
  const user = currentUser();

  if (!user?.refreshToken || !user.deviceId) {
    return Promise.resolve('rejected');
  }

  if (activeRefresh?.refreshToken === user.refreshToken) {
    return activeRefresh.promise;
  }

  if (user.refreshPaused && !requestedByUser) {
    return Promise.resolve('unavailable');
  }

  const { refreshToken } = user;
  const promise = exchangeRefreshToken(refreshToken, user.deviceId).finally(() => {
    if (activeRefresh?.promise === promise) {
      activeRefresh = null;
    }
  });
  activeRefresh = { refreshToken, promise };

  return promise;
}

export async function refreshExpiredToken(): Promise<void> {
  const user = currentUser();

  if (user?.refreshToken && user.expiresAt && Date.now() > user.expiresAt - EXPIRY_MARGIN_MS) {
    await refreshTokens();
  }
}
