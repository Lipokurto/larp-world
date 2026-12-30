import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

import { requestLogin } from '../auth/login-prompt-state';
import { currentUser, refreshExpiredToken, refreshTokens, removeTokensFromError } from '../auth/tokens';

type RequestOptions = {
  params?: Record<string, unknown>,
  data?: Record<string, unknown>,
  // For data an anonymous visitor may also read: never asks to log in, falls back to a request without a token.
  optionalAuth?: boolean,
  // For endpoints that read access_token from the request body.
  tokenInBody?: boolean,
};

export function isAuthRequired(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

function assertOwnApi(url: string): void {
  const apiOrigin = new URL(process.env.REACT_APP_HOST || '', window.location.href).origin;

  if (new URL(url, window.location.href).origin !== apiOrigin) {
    throw new Error('Токен ВК можно отправлять только на API сайта');
  }
}

async function send<T>(
  method: 'get' | 'post' | 'delete',
  url: string,
  options: RequestOptions,
): Promise<AxiosResponse<T>> {
  assertOwnApi(url);

  const perform = async (token?: string): Promise<AxiosResponse<T>> => {
    const config: AxiosRequestConfig = {
      method,
      url,
      params: options.params,
      data: options.tokenInBody ? { ...options.data, access_token: token } : options.data,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    };

    try {
      return await axios.request<T>(config);
    } catch (error) {
      removeTokensFromError(error);
      throw error;
    }
  };

  await refreshExpiredToken();

  const startedBy = currentUser();
  const token = startedBy?.accessToken;
  let authError: unknown;

  try {
    return await perform(token);
  } catch (error) {
    if (!isAuthRequired(error) || (options.optionalAuth && !token)) {
      throw error;
    }

    authError = error;
  }

  if (currentUser()?.accessToken === token) {
    const outcome = await refreshTokens();

    if (outcome.kind === 'unavailable' && !options.optionalAuth) {
      throw outcome.error;
    }
  }

  // The request was made for one person, so it must not be repeated after a logout or under another account.
  if (currentUser()?.id !== startedBy?.id) {
    throw authError;
  }

  const renewedToken = currentUser()?.accessToken;

  if (renewedToken && renewedToken !== token) {
    try {
      return await perform(renewedToken);
    } catch (error) {
      if (!isAuthRequired(error)) {
        throw error;
      }
    }
  }

  if (options.optionalAuth) {
    return perform();
  }

  if (!await requestLogin()) {
    throw authError;
  }

  return perform(currentUser()?.accessToken);
}

export const api = {
  get: <T = any>(url: string, options: RequestOptions = {}): Promise<AxiosResponse<T>> => (
    send<T>('get', url, options)
  ),
  post: <T = any>(
    url: string,
    data: Record<string, unknown>,
    options: RequestOptions = {},
  ): Promise<AxiosResponse<T>> => send<T>('post', url, { ...options, data }),
  delete: <T = any>(url: string, options: RequestOptions = {}): Promise<AxiosResponse<T>> => (
    send<T>('delete', url, options)
  ),
};
