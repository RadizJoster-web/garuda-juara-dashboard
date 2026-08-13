import { apiClient } from './api-client';
import type { ApiResponse } from '@/types/api';
import type { Tag, CreateTagPayload } from '@/types/tag';

export const tagsService = {
  async getTags(): Promise<ApiResponse<Tag[]>> {
    return apiClient<ApiResponse<Tag[]>>('/tags');
  },

  async createTag(payload: CreateTagPayload): Promise<ApiResponse<Tag>> {
    return apiClient<ApiResponse<Tag>>('/tags', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async deleteTag(id: string): Promise<ApiResponse<void>> {
    return apiClient<ApiResponse<void>>(`/tags/${id}`, {
      method: 'DELETE',
    });
  },
};
