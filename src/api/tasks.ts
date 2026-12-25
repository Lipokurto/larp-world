import axios from 'axios';

import { TaskColumn, TaskDraft, TaskStaff, TaskTicket } from '../pages/user/tasks/types';

const host = process.env.REACT_APP_HOST;

export async function fetchTasks(vkId: string): Promise<TaskTicket[]> {
  const response = await axios.get(`${host}/api/tasks`, {
    params: { vk_id: vkId },
  });

  return response.data;
}

export async function fetchTaskStaff(vkId: string): Promise<TaskStaff[]> {
  const response = await axios.get(`${host}/api/task-staff`, {
    params: { vk_id: vkId },
  });

  return response.data;
}

export async function createTask(vkId: string, draft: TaskDraft): Promise<TaskTicket> {
  const response = await axios.post(`${host}/api/task-create`, {
    vk_id: vkId,
    segment: draft.segment,
    title: draft.title,
    body: draft.body,
    assignee_vk_id: draft.assigneeVkId || null,
    priority: draft.priority,
    deadline: draft.deadline || null,
  });

  return response.data;
}

export async function editTask(vkId: string, id: number, draft: TaskDraft): Promise<TaskTicket> {
  const response = await axios.post(`${host}/api/task-edit`, {
    vk_id: vkId,
    id,
    segment: draft.segment,
    title: draft.title,
    body: draft.body,
    assignee_vk_id: draft.assigneeVkId || null,
    priority: draft.priority,
    deadline: draft.deadline || null,
  });

  return response.data;
}

export async function moveTask(
  vkId: string,
  id: number,
  status: TaskColumn,
  result?: string,
): Promise<TaskTicket> {
  const response = await axios.post(`${host}/api/task-status`, {
    vk_id: vkId,
    id,
    board_status: status,
    result: result || '',
  });

  return response.data;
}

export async function deleteTask(vkId: string, id: number): Promise<void> {
  await axios.post(`${host}/api/task-delete`, {
    vk_id: vkId,
    id,
  });
}

export async function updateUserRole(vkId: string, targetVkId: string, status: string): Promise<void> {
  await axios.post(`${host}/api/user-role`, {
    vk_id: vkId,
    target_vk_id: targetVkId,
    status,
  });
}
