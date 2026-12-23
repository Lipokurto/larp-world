import { User } from './type';

export async function confirmDevAuth(): Promise<User> {
  const response = await fetch(`${process.env.REACT_APP_HOST}/auth/dev`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  const data = await response.json();

  if (!response.ok || !data.authorized || !data.user_id || !data.access_token) {
    throw new Error(data.error || 'Сервер не подтвердил авторизацию');
  }

  return {
    id: String(data.user_id),
    href: `https://vk.com/id${data.user_id}`,
    accessToken: data.access_token,
  };
}
