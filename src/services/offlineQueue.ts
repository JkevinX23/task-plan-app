import AsyncStorage from '@react-native-async-storage/async-storage';
import { connectivityService } from './connectivity';

export interface OfflineAction {
  id: string;
  type:
    | 'CREATE_TASK'
    | 'UPDATE_TASK'
    | 'DELETE_TASK'
    | 'COMPLETE_TASK'
    | 'UPDATE_PROFILE'
    | 'UPDATE_HOUSE';
  payload: any;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
}

export interface SyncResult {
  success: boolean;
  actionId: string;
  error?: string;
}

class OfflineQueueService {
  private queue: OfflineAction[] = [];
  private isProcessing = false;
  private syncInterval: NodeJS.Timeout | null = null;
  private readonly STORAGE_KEY = 'offline_queue';
  private readonly MAX_RETRIES = 3;
  private readonly SYNC_INTERVAL = 30000; // 30 seconds

  constructor() {
    this.initialize();
  }

  /**
   * Initialize the offline queue service
   */
  private async initialize() {
    try {
      // Load existing queue from storage
      await this.loadQueue();

      // Start sync interval
      this.startSyncInterval();

      // Listen for connectivity changes
      connectivityService.subscribe(state => {
        if (state.isConnected) {
          this.processQueue();
        }
      });
    } catch (error) {
      console.error('Failed to initialize offline queue:', error);
    }
  }

  /**
   * Add action to offline queue
   */
  async addAction(
    type: OfflineAction['type'],
    payload: any,
    maxRetries: number = this.MAX_RETRIES
  ): Promise<string> {
    const action: OfflineAction = {
      id: this.generateActionId(),
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries,
    };

    this.queue.push(action);
    await this.saveQueue();

    console.log(`Added offline action: ${type}`, action);

    // Try to process immediately if online
    if (connectivityService.isOnline()) {
      this.processQueue();
    }

    return action.id;
  }

  /**
   * Process the offline queue
   */
  private async processQueue() {
    if (
      this.isProcessing ||
      !connectivityService.isOnline() ||
      this.queue.length === 0
    ) {
      return;
    }

    this.isProcessing = true;
    console.log(`Processing ${this.queue.length} offline actions`);

    const actionsToProcess = [...this.queue];
    const results: SyncResult[] = [];

    for (const action of actionsToProcess) {
      try {
        const success = await this.executeAction(action);

        if (success) {
          // Remove successful action from queue
          this.queue = this.queue.filter(a => a.id !== action.id);
          results.push({ success: true, actionId: action.id });
        } else {
          // Increment retry count
          action.retryCount++;

          if (action.retryCount >= action.maxRetries) {
            // Remove action after max retries
            this.queue = this.queue.filter(a => a.id !== action.id);
            results.push({
              success: false,
              actionId: action.id,
              error: 'Max retries exceeded',
            });
          }
        }
      } catch (error) {
        console.error(`Failed to execute action ${action.id}:`, error);
        action.retryCount++;

        if (action.retryCount >= action.maxRetries) {
          this.queue = this.queue.filter(a => a.id !== action.id);
          results.push({
            success: false,
            actionId: action.id,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }
    }

    // Save updated queue
    await this.saveQueue();
    this.isProcessing = false;

    // Notify about sync results
    this.notifySyncResults(results);
  }

  /**
   * Execute a single offline action
   */
  private async executeAction(action: OfflineAction): Promise<boolean> {
    try {
      switch (action.type) {
        case 'CREATE_TASK':
          return await this.syncCreateTask(action.payload);
        case 'UPDATE_TASK':
          return await this.syncUpdateTask(action.payload);
        case 'DELETE_TASK':
          return await this.syncDeleteTask(action.payload);
        case 'COMPLETE_TASK':
          return await this.syncCompleteTask(action.payload);
        case 'UPDATE_PROFILE':
          return await this.syncUpdateProfile(action.payload);
        case 'UPDATE_HOUSE':
          return await this.syncUpdateHouse(action.payload);
        default:
          console.warn(`Unknown action type: ${action.type}`);
          return false;
      }
    } catch (error) {
      console.error(`Error executing action ${action.type}:`, error);
      return false;
    }
  }

  /**
   * Sync create task action
   */
  private async syncCreateTask(payload: any): Promise<boolean> {
    // Import API client dynamically to avoid circular dependencies
    const { tasksApi } = await import('@/api/endpoints');
    await tasksApi.createTask(payload.houseId, payload.data);
    return true;
  }

  /**
   * Sync update task action
   */
  private async syncUpdateTask(payload: any): Promise<boolean> {
    const { tasksApi } = await import('@/api/endpoints');
    await tasksApi.updateTask(payload.taskId, payload.data);
    return true;
  }

  /**
   * Sync delete task action
   */
  private async syncDeleteTask(payload: any): Promise<boolean> {
    const { tasksApi } = await import('@/api/endpoints');
    await tasksApi.deleteTask(payload.taskId);
    return true;
  }

  /**
   * Sync complete task action
   */
  private async syncCompleteTask(payload: any): Promise<boolean> {
    const { tasksApi } = await import('@/api/endpoints');
    await tasksApi.completeTask(payload.taskId, payload.data);
    return true;
  }

  /**
   * Sync update profile action
   */
  private async syncUpdateProfile(payload: any): Promise<boolean> {
    const { usersApi } = await import('@/api/endpoints');
    await usersApi.updateProfile(payload.data);
    return true;
  }

  /**
   * Sync update house action
   */
  private async syncUpdateHouse(payload: any): Promise<boolean> {
    const { housesApi } = await import('@/api/endpoints');
    await housesApi.updateHouse(payload.houseId, payload.data);
    return true;
  }

  /**
   * Start sync interval
   */
  private startSyncInterval() {
    this.syncInterval = setInterval(() => {
      if (connectivityService.isOnline()) {
        this.processQueue();
      }
    }, this.SYNC_INTERVAL);
  }

  /**
   * Stop sync interval
   */
  private stopSyncInterval() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * Load queue from storage
   */
  private async loadQueue() {
    try {
      const stored = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
        console.log(`Loaded ${this.queue.length} offline actions`);
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }
  }

  /**
   * Save queue to storage
   */
  private async saveQueue() {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  }

  /**
   * Generate unique action ID
   */
  private generateActionId(): string {
    return `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Notify about sync results
   */
  private notifySyncResults(results: SyncResult[]) {
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    if (successful > 0) {
      console.log(`Successfully synced ${successful} actions`);
    }

    if (failed > 0) {
      console.warn(`Failed to sync ${failed} actions`);
    }
  }

  /**
   * Get current queue status
   */
  getQueueStatus() {
    return {
      totalActions: this.queue.length,
      pendingActions: this.queue.filter(a => a.retryCount < a.maxRetries)
        .length,
      failedActions: this.queue.filter(a => a.retryCount >= a.maxRetries)
        .length,
      isProcessing: this.isProcessing,
    };
  }

  /**
   * Get queue actions
   */
  getQueue(): OfflineAction[] {
    return [...this.queue];
  }

  /**
   * Clear all actions from queue
   */
  async clearQueue() {
    this.queue = [];
    await this.saveQueue();
    console.log('Offline queue cleared');
  }

  /**
   * Retry failed actions
   */
  async retryFailedActions() {
    const failedActions = this.queue.filter(a => a.retryCount >= a.maxRetries);

    for (const action of failedActions) {
      action.retryCount = 0;
    }

    await this.saveQueue();

    if (connectivityService.isOnline()) {
      this.processQueue();
    }
  }

  /**
   * Cleanup service
   */
  cleanup() {
    this.stopSyncInterval();
    this.queue = [];
  }
}

// Singleton instance
export const offlineQueueService = new OfflineQueueService();

/**
 * React hook for offline queue
 */
export const useOfflineQueue = () => {
  const addAction = (
    type: OfflineAction['type'],
    payload: any,
    maxRetries?: number
  ) => offlineQueueService.addAction(type, payload, maxRetries);

  const getQueueStatus = () => offlineQueueService.getQueueStatus();
  const getQueue = () => offlineQueueService.getQueue();
  const clearQueue = () => offlineQueueService.clearQueue();
  const retryFailedActions = () => offlineQueueService.retryFailedActions();

  return {
    addAction,
    getQueueStatus,
    getQueue,
    clearQueue,
    retryFailedActions,
  };
};
