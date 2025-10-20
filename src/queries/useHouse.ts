import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { housesApi } from '@/api/endpoints';
import { QUERY_KEYS } from '@/constants';
import type { UpdateHouseRequest, RemoveUserRequest } from '@/models/schemas';

/**
 * House React Query hooks
 * Handles house management, members, and invitations
 */
export const useHouse = () => {
  const queryClient = useQueryClient();

  /**
   * Get house information by ID
   */
  const useHouse = (houseId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.HOUSE, houseId],
      queryFn: () => housesApi.getHouse(houseId),
      enabled: !!houseId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get house members
   */
  const useHouseMembers = (houseId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.HOUSE_MEMBERS, houseId],
      queryFn: () => housesApi.getMembers(houseId),
      enabled: !!houseId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get house statistics
   */
  const useHouseStats = (houseId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.HOUSE_STATS, houseId],
      queryFn: () => housesApi.getHouseStats(houseId),
      enabled: !!houseId,
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  /**
   * Get house activity log
   */
  const useHouseActivity = (
    houseId: string,
    params?: {
      page?: number;
      limit?: number;
      type?: string;
    }
  ) => {
    return useQuery({
      queryKey: [QUERY_KEYS.HOUSE_ACTIVITY, houseId, params],
      queryFn: () => housesApi.getHouseActivity(houseId, params),
      enabled: !!houseId,
      staleTime: 2 * 60 * 1000, // 2 minutes
    });
  };

  /**
   * Update house mutation
   */
  const useUpdateHouse = () => {
    return useMutation({
      mutationFn: async ({
        houseId,
        data,
      }: {
        houseId: string;
        data: UpdateHouseRequest;
      }) => {
        const updatedHouse = await housesApi.updateHouse(houseId, data);
        return { houseId, house: updatedHouse };
      },
      onSuccess: ({ houseId, house }) => {
        // Update house in cache
        queryClient.setQueryData([QUERY_KEYS.HOUSE, houseId], house);

        // Invalidate related queries
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE, houseId],
        });
      },
      onError: error => {
        console.error('Update house failed:', error);
      },
    });
  };

  /**
   * Remove user from house mutation
   */
  const useRemoveUser = () => {
    return useMutation({
      mutationFn: async ({
        houseId,
        data,
      }: {
        houseId: string;
        data: RemoveUserRequest;
      }) => {
        await housesApi.removeUser(houseId, data);
        return { houseId, userId: data.userId };
      },
      onSuccess: ({ houseId, userId }) => {
        // Invalidate house members
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE_MEMBERS, houseId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE_ACTIVITY, houseId],
        });

        // Remove user from cache if it exists
        queryClient.removeQueries({ queryKey: [QUERY_KEYS.USER, userId] });
      },
      onError: error => {
        console.error('Remove user failed:', error);
      },
    });
  };

  /**
   * Leave house mutation
   */
  const useLeaveHouse = () => {
    return useMutation({
      mutationFn: async (houseId: string) => {
        await housesApi.leaveHouse(houseId);
        return houseId;
      },
      onSuccess: houseId => {
        // Clear all house-related data
        queryClient.removeQueries({ queryKey: [QUERY_KEYS.HOUSE, houseId] });
        queryClient.removeQueries({
          queryKey: [QUERY_KEYS.HOUSE_MEMBERS, houseId],
        });
        queryClient.removeQueries({
          queryKey: [QUERY_KEYS.HOUSE_STATS, houseId],
        });
        queryClient.removeQueries({
          queryKey: [QUERY_KEYS.HOUSE_ACTIVITY, houseId],
        });
        queryClient.removeQueries({ queryKey: [QUERY_KEYS.TASKS, houseId] });
        queryClient.removeQueries({
          queryKey: [QUERY_KEYS.TODAY_TASKS, houseId],
        });
        queryClient.removeQueries({
          queryKey: [QUERY_KEYS.OVERDUE_TASKS, houseId],
        });
        queryClient.removeQueries({
          queryKey: [QUERY_KEYS.TASK_STATS, houseId],
        });

        // Invalidate user data to refetch house info
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER] });
      },
      onError: error => {
        console.error('Leave house failed:', error);
      },
    });
  };

  /**
   * Transfer house ownership mutation
   */
  const useTransferOwnership = () => {
    return useMutation({
      mutationFn: async ({
        houseId,
        newOwnerId,
      }: {
        houseId: string;
        newOwnerId: string;
      }) => {
        await housesApi.transferOwnership(houseId, newOwnerId);
        return { houseId, newOwnerId };
      },
      onSuccess: ({ houseId }) => {
        // Invalidate house and members data
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE, houseId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE_MEMBERS, houseId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE_ACTIVITY, houseId],
        });

        // Invalidate user data to refetch role
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER] });
      },
      onError: error => {
        console.error('Transfer ownership failed:', error);
      },
    });
  };

  /**
   * Generate invite code mutation
   */
  const useGenerateInviteCode = () => {
    return useMutation({
      mutationFn: async (houseId: string) => {
        const response = await housesApi.generateInviteCode(houseId);
        return { houseId, inviteCode: response.inviteCode };
      },
      onSuccess: ({ houseId }) => {
        // Invalidate house data to get updated invite code
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE, houseId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE_ACTIVITY, houseId],
        });
      },
      onError: error => {
        console.error('Generate invite code failed:', error);
      },
    });
  };

  /**
   * Join house mutation
   */
  const useJoinHouse = () => {
    return useMutation({
      mutationFn: async (inviteCode: string) => {
        const house = await housesApi.joinHouse(inviteCode);
        return house;
      },
      onSuccess: house => {
        // Add house to cache
        queryClient.setQueryData([QUERY_KEYS.HOUSE, house.id], house);

        // Invalidate user data to get updated house info
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER] });

        // Invalidate house members
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE_MEMBERS, house.id],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.HOUSE_ACTIVITY, house.id],
        });
      },
      onError: error => {
        console.error('Join house failed:', error);
      },
    });
  };

  return {
    // Queries
    useHouse,
    useHouseMembers,
    useHouseStats,
    useHouseActivity,

    // Mutations
    useUpdateHouse,
    useRemoveUser,
    useLeaveHouse,
    useTransferOwnership,
    useGenerateInviteCode,
    useJoinHouse,
  };
};
