import { api } from './request';

import { ModerateCounts, ModerateTicket, ModerateStatus } from '../pages/user/moderation/types';

const host = process.env.REACT_APP_HOST;

export async function fetchModerateTickets(vkId: string): Promise<ModerateTicket[]> {
  const response = await api.get(`${host}/api/moderate`, {
    params: { vk_id: vkId },
  });

  return response.data;
}

export async function fetchModerateCounts(vkId: string): Promise<ModerateCounts> {
  const response = await api.get(`${host}/api/moderate-counts`, {
    params: { vk_id: vkId },
  });

  return response.data;
}

export async function moveModerateTicket(vkId: string, id: number, status: ModerateStatus): Promise<ModerateTicket> {
  const response = await api.post(`${host}/api/moderate-move`, {
    vk_id: vkId,
    id,
    status,
  });

  return response.data;
}

export async function approveModerateTicket(vkId: string, id: number): Promise<ModerateTicket> {
  const response = await api.post(`${host}/api/moderate-approve`, {
    vk_id: vkId,
    id,
  });

  return response.data;
}

export async function rejectModerateTicket(vkId: string, id: number): Promise<ModerateTicket> {
  const response = await api.post(`${host}/api/moderate-reject`, {
    vk_id: vkId,
    id,
  });

  return response.data;
}
