import { api } from './request';

const host = process.env.REACT_APP_HOST;

export type RecommendationRequest = {
  id: number,
  title: string,
  url: string,
  category: string,
  city: string,
  comment: string,
  status: string,
  rejectReason: string,
  likesCount: number,
  createdAt: string,
};

export type CabinetRecommendations = {
  likes_available: number,
  likes_earned: number,
  likes_spent: number,
  can_create: boolean,
  requests: RecommendationRequest[],
  monthly_limit?: number | null,
  monthly_used?: number | null,
  monthly_remaining?: number | null,
  limit_resets_at?: string | null,
};

export type RecommendationDraft = {
  title: string,
  url: string,
  category: string,
  city: string,
  comment: string,
};

export type PublishedRecommendation = {
  id: number,
  title: string,
  url: string,
  category: string,
  city: string,
  comment: string,
  likesCount: number,
  likedByMe: boolean,
  createdAt: string,
};

export type PublishedCatalog = {
  items: PublishedRecommendation[],
  can_vote: boolean,
  likes_available: number,
};

export type RecommendationLikeResult = {
  id: number,
  likesCount: number,
  likedByMe: boolean,
  likes_available: number,
};

export async function fetchPublishedRecommendations(vkId?: string): Promise<PublishedCatalog> {
  const response = await api.get(`${host}/api/recommendations`, {
    params: vkId ? { vk_id: vkId } : undefined,
    optionalAuth: true,
  });

  return response.data;
}

export async function likePublishedRecommendation(
  vkId: string,
  recommendationId: number,
): Promise<RecommendationLikeResult> {
  const response = await api.post(`${host}/api/recommendations/like`, {
    vk_id: vkId,
    recommendation_id: recommendationId,
  });

  return response.data;
}

export async function fetchCabinetRecommendations(vkId: string): Promise<CabinetRecommendations> {
  const response = await api.get(`${host}/api/cabinet-recommendations`, {
    params: { vk_id: vkId },
  });

  return response.data;
}

export async function createCabinetRecommendation(
  vkId: string,
  draft: RecommendationDraft,
): Promise<CabinetRecommendations> {
  const response = await api.post(`${host}/api/cabinet-recommendations`, {
    vk_id: vkId,
    title: draft.title,
    url: draft.url,
    category: draft.category,
    city: draft.city,
    comment: draft.comment,
  });

  return response.data;
}

export async function createAdminRecommendation(
  vkId: string,
  draft: RecommendationDraft,
): Promise<PublishedRecommendation> {
  const response = await axios.post(`${host}/api/admin/recommendations`, {
    vk_id: vkId,
    title: draft.title,
    url: draft.url,
    category: draft.category,
    city: draft.city,
    comment: draft.comment,
  });

  return response.data;
}
