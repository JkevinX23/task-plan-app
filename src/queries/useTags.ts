import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tagsApi } from '@/api/endpoints';
import { QUERY_KEYS } from '@/constants';

/**
 * Tags React Query hooks
 * Handles tag CRUD operations and management
 */
export const useTags = () => {
  const queryClient = useQueryClient();

  /**
   * Get all tags for a house
   */
  const useTags = (houseId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TAGS, houseId],
      queryFn: () => tagsApi.getTags(houseId),
      enabled: !!houseId,
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  /**
   * Get single tag by ID
   */
  const useTag = (tagId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TAG, tagId],
      queryFn: () => tagsApi.getTag(tagId),
      enabled: !!tagId,
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  /**
   * Get popular tags (most used)
   */
  const usePopularTags = (houseId: string, limit = 10) => {
    return useQuery({
      queryKey: [QUERY_KEYS.POPULAR_TAGS, houseId, limit],
      queryFn: () => tagsApi.getPopularTags(houseId, limit),
      enabled: !!houseId,
      staleTime: 15 * 60 * 1000, // 15 minutes
    });
  };

  /**
   * Search tags by name
   */
  const useSearchTags = (houseId: string, query: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.SEARCH_TAGS, houseId, query],
      queryFn: () => tagsApi.searchTags(houseId, query),
      enabled: !!houseId && !!query && query.length > 0,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Create tag mutation
   */
  const useCreateTag = () => {
    return useMutation({
      mutationFn: async ({
        houseId,
        data,
      }: {
        houseId: string;
        data: { name: string; color?: string };
      }) => {
        const newTag = await tagsApi.createTag(houseId, data);
        return { houseId, tag: newTag };
      },
      onSuccess: ({ houseId, tag }) => {
        // Add new tag to cache
        queryClient.setQueryData([QUERY_KEYS.TAG, tag.id], tag);

        // Invalidate tags list
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TAGS, houseId] });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.POPULAR_TAGS, houseId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.SEARCH_TAGS, houseId],
        });
      },
      onError: error => {
        console.error('Create tag failed:', error);
      },
    });
  };

  /**
   * Update tag mutation
   */
  const useUpdateTag = () => {
    return useMutation({
      mutationFn: async ({
        tagId,
        data,
      }: {
        tagId: string;
        data: { name?: string; color?: string };
      }) => {
        const updatedTag = await tagsApi.updateTag(tagId, data);
        return updatedTag;
      },
      onSuccess: updatedTag => {
        // Update tag in cache
        queryClient.setQueryData([QUERY_KEYS.TAG, updatedTag.id], updatedTag);

        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TAGS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.POPULAR_TAGS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SEARCH_TAGS] });
      },
      onError: error => {
        console.error('Update tag failed:', error);
      },
    });
  };

  /**
   * Delete tag mutation
   */
  const useDeleteTag = () => {
    return useMutation({
      mutationFn: async (tagId: string) => {
        await tagsApi.deleteTag(tagId);
        return tagId;
      },
      onSuccess: tagId => {
        // Remove tag from cache
        queryClient.removeQueries({ queryKey: [QUERY_KEYS.TAG, tagId] });

        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TAGS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.POPULAR_TAGS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SEARCH_TAGS] });

        // Invalidate tasks that might have used this tag
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
      },
      onError: error => {
        console.error('Delete tag failed:', error);
      },
    });
  };

  return {
    // Queries
    useTags,
    useTag,
    usePopularTags,
    useSearchTags,

    // Mutations
    useCreateTag,
    useUpdateTag,
    useDeleteTag,
  };
};
