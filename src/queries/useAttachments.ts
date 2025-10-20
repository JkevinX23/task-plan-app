import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { attachmentsApi } from '@/api/endpoints';
import { QUERY_KEYS } from '@/constants';

/**
 * Attachments React Query hooks
 * Handles attachment upload, download, and management
 */
export const useAttachments = () => {
  const queryClient = useQueryClient();

  /**
   * Get task attachments
   */
  const useTaskAttachments = (taskId: string) => {
    return useQuery({
      queryKey: QUERY_KEYS.TASK_ATTACHMENTS(taskId),
      queryFn: () => attachmentsApi.getTaskAttachments(taskId),
      enabled: !!taskId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get single attachment
   */
  const useAttachment = (attachmentId: string) => {
    return useQuery({
      queryKey: QUERY_KEYS.ATTACHMENT(attachmentId),
      queryFn: () => attachmentsApi.getAttachment(attachmentId),
      enabled: !!attachmentId,
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  /**
   * Get user's attachments
   */
  const useUserAttachments = (params?: {
    page?: number;
    limit?: number;
    taskId?: string;
  }) => {
    return useQuery({
      queryKey: [QUERY_KEYS.USER_ATTACHMENTS, params],
      queryFn: () => attachmentsApi.getUserAttachments(params),
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get attachment statistics
   */
  const useAttachmentStats = () => {
    return useQuery({
      queryKey: QUERY_KEYS.ATTACHMENT_STATS,
      queryFn: () => attachmentsApi.getAttachmentStats(),
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  /**
   * Upload attachment mutation
   */
  const useUploadAttachment = () => {
    return useMutation({
      mutationFn: async ({ taskId, file }: { taskId: string; file: any }) => {
        return attachmentsApi.uploadAttachment(taskId, file);
      },
      onSuccess: (_, variables) => {
        // Invalidate task attachments
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.TASK_ATTACHMENTS(variables.taskId),
        });
        // Invalidate user attachments
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.USER_ATTACHMENTS,
        });
        // Invalidate attachment stats
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.ATTACHMENT_STATS,
        });
      },
      onError: error => {
        console.error('Upload attachment error:', error);
      },
    });
  };

  /**
   * Delete attachment mutation
   */
  const useDeleteAttachment = () => {
    return useMutation({
      mutationFn: async (attachmentId: string) => {
        return attachmentsApi.deleteAttachment(attachmentId);
      },
      onSuccess: (_, attachmentId) => {
        // Remove from cache
        queryClient.removeQueries({
          queryKey: QUERY_KEYS.ATTACHMENT(attachmentId),
        });
        // Invalidate all attachment queries
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.TASK_ATTACHMENTS],
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.USER_ATTACHMENTS,
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.ATTACHMENT_STATS,
        });
      },
      onError: error => {
        console.error('Delete attachment error:', error);
      },
    });
  };

  /**
   * Bulk delete attachments mutation
   */
  const useBulkDeleteAttachments = () => {
    return useMutation({
      mutationFn: async (attachmentIds: string[]) => {
        return attachmentsApi.bulkDeleteAttachments(attachmentIds);
      },
      onSuccess: () => {
        // Invalidate all attachment queries
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.TASK_ATTACHMENTS],
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.USER_ATTACHMENTS,
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.ATTACHMENT_STATS,
        });
      },
      onError: error => {
        console.error('Bulk delete attachments error:', error);
      },
    });
  };

  /**
   * Get attachment download URL
   */
  const useAttachmentUrl = (attachmentId: string) => {
    return useQuery({
      queryKey: QUERY_KEYS.ATTACHMENT_URL(attachmentId),
      queryFn: () => attachmentsApi.getAttachmentUrl(attachmentId),
      enabled: !!attachmentId,
      staleTime: 2 * 60 * 1000, // 2 minutes (URLs expire)
    });
  };

  return {
    // Queries
    useTaskAttachments,
    useAttachment,
    useUserAttachments,
    useAttachmentStats,
    useAttachmentUrl,

    // Mutations
    useUploadAttachment,
    useDeleteAttachment,
    useBulkDeleteAttachments,
  };
};
