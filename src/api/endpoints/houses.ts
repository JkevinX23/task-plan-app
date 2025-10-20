import { apiClient } from '@/api/client/axios';
import {
  House,
  User,
  UpdateHouseRequest,
  RemoveUserRequest,
  HouseSchema,
  UserSchema,
  UpdateHouseRequestSchema,
  RemoveUserRequestSchema,
} from '@/models/schemas';

/**
 * Houses API endpoints
 * Handles house management, members, and invitations
 */
export const housesApi = {
  /**
   * Get house information by ID
   */
  async getHouse(houseId: string): Promise<House> {
    const response = await apiClient.get<House>(`/api/houses/${houseId}`);
    return HouseSchema.parse(response);
  },

  /**
   * Update house information
   */
  async updateHouse(houseId: string, data: UpdateHouseRequest): Promise<House> {
    const validatedData = UpdateHouseRequestSchema.parse(data);

    const response = await apiClient.put<House>(
      `/api/houses/${houseId}`,
      validatedData
    );

    return HouseSchema.parse(response);
  },

  /**
   * Get house members
   */
  async getMembers(houseId: string): Promise<User[]> {
    const response = await apiClient.get<User[]>(
      `/api/houses/${houseId}/users`
    );
    return response.map(user => UserSchema.parse(user));
  },

  /**
   * Remove user from house
   */
  async removeUser(houseId: string, data: RemoveUserRequest): Promise<void> {
    const validatedData = RemoveUserRequestSchema.parse(data);

    await apiClient.delete(`/api/houses/${houseId}/users`, {
      data: validatedData,
    });
  },

  /**
   * Leave house (current user)
   */
  async leaveHouse(houseId: string): Promise<void> {
    await apiClient.post(`/api/houses/${houseId}/leave`);
  },

  /**
   * Transfer house ownership
   */
  async transferOwnership(houseId: string, newOwnerId: string): Promise<void> {
    await apiClient.post(`/api/houses/${houseId}/transfer-ownership`, {
      newOwnerId,
    });
  },

  /**
   * Generate new invite code
   */
  async generateInviteCode(houseId: string): Promise<{ inviteCode: string }> {
    const response = await apiClient.post<{ inviteCode: string }>(
      `/api/houses/${houseId}/generate-invite-code`
    );

    return response as any;
  },

  /**
   * Join house with invite code
   */
  async joinHouse(inviteCode: string): Promise<House> {
    const response = await apiClient.post<House>('/api/houses/join', {
      inviteCode,
    });

    return HouseSchema.parse(response);
  },

  /**
   * Get house statistics
   */
  async getHouseStats(houseId: string): Promise<{
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
    totalMembers: number;
    activeMembers: number;
  }> {
    const response = await apiClient.get(`/api/houses/${houseId}/stats`);

    return response as {
      totalTasks: number;
      completedTasks: number;
      pendingTasks: number;
      overdueTasks: number;
      totalMembers: number;
      activeMembers: number;
    };
  },

  /**
   * Get house activity log
   */
  async getHouseActivity(
    houseId: string,
    params?: {
      page?: number;
      limit?: number;
      type?: string;
    }
  ): Promise<{
    activities: Array<{
      id: string;
      type: string;
      description: string;
      userId: string;
      userName: string;
      createdAt: string;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const response = await apiClient.get(`/api/houses/${houseId}/activity`, {
      params,
    });

    return response as any;
  },
};
