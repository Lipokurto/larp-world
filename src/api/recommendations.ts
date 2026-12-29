import axios from 'axios';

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
  requests: RecommendationRequest[],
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
  createdAt: string,
};

export async function fetchPublishedRecommendations(): Promise<PublishedRecommendation[]> {
  const response = await axios.get(`${host}/api/recommendations`);

  return response.data;
}

export async function fetchCabinetRecommendations(vkId: string): Promise<CabinetRecommendations> {
  const response = await axios.get(`${host}/api/cabinet-recommendations`, {
    params: { vk_id: vkId },
  });

  return response.data;
}

export async function createCabinetRecommendation(
  vkId: string,
  draft: RecommendationDraft,
): Promise<CabinetRecommendations> {
  const response = await axios.post(`${host}/api/cabinet-recommendations`, {
    vk_id: vkId,
    title: draft.title,
    url: draft.url,
    category: draft.category,
    city: draft.city,
    comment: draft.comment,
  });

  return response.data;
}
