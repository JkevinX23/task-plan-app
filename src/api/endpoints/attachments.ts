import { apiClient } from '@/api/client/axios';
import { TaskAttachment, TaskAttachmentSchema } from '@/models/schemas';

/**
 * Attachments API endpoints
 * Handles file uploads and management for tasks
 */
export const attachmentsApi = {
  /**
   * Upload attachment to task
   */
  async uploadAttachment(
    taskId: string,
    file: FormData,
    onProgress?: (progress: number) => void
  ): Promise<TaskAttachment> {
    const response = await apiClient.upload<TaskAttachment>(
      `/api/tasks/${taskId}/attachments`,
      file,
      onProgress
    );

    return TaskAttachmentSchema.parse(response);
  },

  /**
   * Get task attachments
   */
  async getTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
    const response = await apiClient.get<TaskAttachment[]>(
      `/api/tasks/${taskId}/attachments`
    );
    return response.map(attachment => TaskAttachmentSchema.parse(attachment));
  },

  /**
   * Get single attachment
   */
  async getAttachment(attachmentId: string): Promise<TaskAttachment> {
    const response = await apiClient.get<TaskAttachment>(
      `/api/attachments/${attachmentId}`
    );
    return TaskAttachmentSchema.parse(response);
  },

  /**
   * Download attachment
   */
  async downloadAttachment(attachmentId: string): Promise<ArrayBuffer> {
    const response = await apiClient.get(
      `/api/attachments/${attachmentId}/download`,
      {
        responseType: 'arraybuffer',
      }
    );

    return response as ArrayBuffer;
  },

  /**
   * Get attachment download URL
   */
  async getAttachmentUrl(attachmentId: string): Promise<{ url: string }> {
    const response = await apiClient.get<{ url: string }>(
      `/api/attachments/${attachmentId}/url`
    );
    return response as any;
  },

  /**
   * Delete attachment
   */
  async deleteAttachment(attachmentId: string): Promise<void> {
    await apiClient.delete(`/api/attachments/${attachmentId}`);
  },

  /**
   * Get user's attachments
   */
  async getUserAttachments(params?: {
    page?: number;
    limit?: number;
    taskId?: string;
    mimetype?: string;
  }): Promise<{
    attachments: TaskAttachment[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const response = await apiClient.get<{
      attachments: TaskAttachment[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>('/api/attachments/my', { params });

    return {
      ...response,
      attachments: response.attachments.map(attachment =>
        TaskAttachmentSchema.parse(attachment)
      ),
    };
  },

  /**
   * Get attachment statistics
   */
  async getAttachmentStats(): Promise<{
    totalSize: number;
    totalFiles: number;
    byMimetype: Record<string, number>;
    recentUploads: TaskAttachment[];
  }> {
    const response = await apiClient.get('/api/attachments/stats');
    return {
      ...(response as any),
      recentUploads: (response as any).recentUploads.map((attachment: any) =>
        TaskAttachmentSchema.parse(attachment)
      ),
    };
  },

  /**
   * Bulk delete attachments
   */
  async bulkDeleteAttachments(attachmentIds: string[]): Promise<void> {
    await apiClient.post('/api/attachments/bulk-delete', {
      attachmentIds,
    });
  },

  /**
   * Clean up orphaned attachments
   */
  async cleanupOrphanedAttachments(): Promise<{
    deletedCount: number;
    freedSpace: number;
  }> {
    const response = await apiClient.post('/api/attachments/cleanup');
    return response as { deletedCount: number; freedSpace: number };
  },
};
