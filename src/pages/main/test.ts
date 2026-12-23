import { VKResponse } from './type';

export const testResponse: VKResponse = {
  session: {
    access_token: 'vk1.a.',
    expire: 1741540000,
    secret: 'oauth',
    sig: '38c06',
    user: {
      domain: 'ivanov_ivan',
      first_name: 'Иван',
      href: 'https://vk.com/id10001',
      id: '10001',
      last_name: 'Иванов',
      nickname: '',
    },
  },
  status: 'connected',
  };
