import { apiClient } from '@/api/client/axios';
import { Tag, TagSchema } from '@/models/schemas';

/**
 * Tags API endpoints
 * Handles tag CRUD operations
 */
export const tagsApi = {
  /**
   * Get all tags for a house
   */
  async getTags(houseId: string): Promise<Tag[]> {
    const response = await apiClient.get<Tag[]>(`/api/houses/${houseId}/tags`);
    return response.map(tag => TagSchema.parse(tag));
  },

  /**
   * Get single tag by ID
   */
  async getTag(tagId: string): Promise<Tag> {
    const response = await apiClient.get<Tag>(`/api/tags/${tagId}`);
    return TagSchema.parse(response);
  },

  /**
   * Create new tag
   */
  async createTag(
    houseId: string,
    data: {
      name: string;
      color?: string;
    }
  ): Promise<Tag> {
    const response = await apiClient.post<Tag>(`/api/houses/${houseId}/tags`, {
      name: data.name,
      color: data.color || '#808080',
    });

    return TagSchema.parse(response);
  },

  /**
   * Update existing tag
   */
  async updateTag(
    tagId: string,
    data: {
      name?: string;
      color?: string;
    }
  ): Promise<Tag> {
    const response = await apiClient.put<Tag>(`/api/tags/${tagId}`, data);
    return TagSchema.parse(response);
  },

  /**
   * Delete tag
   */
  async deleteTag(tagId: string): Promise<void> {
    await apiClient.delete(`/api/tags/${tagId}`);
  },

  /**
   * Get tags used by tasks
   */
  async getPopularTags(
    houseId: string,
    limit = 10
  ): Promise<
    Array<
      Tag & {
        taskCount: number;
      }
    >
  > {
    const response = await apiClient.get<
      Array<
        Tag & {
          taskCount: number;
        }
      >
    >(`/api/houses/${houseId}/tags/popular`, {
      params: { limit },
    });

    return response.map(tag => ({
      ...TagSchema.parse(tag),
      taskCount: tag.taskCount,
    }));
  },

  /**
   * Search tags by name
   */
  async searchTags(houseId: string, query: string): Promise<Tag[]> {
    const response = await apiClient.get<Tag[]>(
      `/api/houses/${houseId}/tags/search`,
      {
        params: { q: query },
      }
    );

    return response.map(tag => TagSchema.parse(tag));
  },
};
