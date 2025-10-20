import * as Linking from 'expo-linking';
import { router } from 'expo-router';

export interface DeepLinkData {
  type: 'task' | 'house' | 'profile' | 'auth';
  id?: string;
  action?: 'view' | 'edit' | 'complete';
  params?: Record<string, string>;
}

class DeepLinkService {
  private isInitialized = false;

  /**
   * Initialize deep link handling
   */
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Handle deep links when app is already running
      const subscription = Linking.addEventListener('url', this.handleDeepLink);

      // Handle deep links when app is opened from a closed state
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        this.handleDeepLink({ url: initialUrl });
      }

      this.isInitialized = true;
      return subscription;
    } catch (error) {
      console.error('Failed to initialize deep links:', error);
      return undefined;
    }
  }

  /**
   * Handle incoming deep links
   */
  private handleDeepLink = (event: { url: string }) => {
    try {
      const { hostname, path, queryParams } = Linking.parse(event.url);

      console.log('Deep link received:', { hostname, path, queryParams });

      // Parse the deep link data
      const deepLinkData = this.parseDeepLink(
        hostname,
        path,
        queryParams as Record<string, string> | null
      );

      if (deepLinkData) {
        this.navigateToDeepLink(deepLinkData);
      }
    } catch (error) {
      console.error('Error handling deep link:', error);
    }
  };

  /**
   * Parse deep link URL into structured data
   */
  private parseDeepLink(
    _hostname: string | null,
    path: string | null,
    queryParams: Record<string, string> | null = {}
  ): DeepLinkData | null {
    const params = queryParams || {};
    // Handle different deep link patterns
    if (path?.startsWith('/task/')) {
      const taskId = path.split('/')[2];
      return {
        type: 'task',
        ...(taskId && { id: taskId }),
        action: (params.action as 'view' | 'edit' | 'complete') || 'view',
        params: params,
      };
    }

    if (path?.startsWith('/house')) {
      return {
        type: 'house',
        action: (params.action as 'view' | 'edit') || 'view',
        params: params,
      };
    }

    if (path?.startsWith('/profile')) {
      return {
        type: 'profile',
        action: (params.action as 'view' | 'edit') || 'view',
        params: params,
      };
    }

    if (path?.startsWith('/auth')) {
      return {
        type: 'auth',
        params: params,
      };
    }

    return null;
  }

  /**
   * Navigate to the appropriate screen based on deep link data
   */
  private navigateToDeepLink(data: DeepLinkData) {
    try {
      switch (data.type) {
        case 'task':
          if (data.id) {
            this.navigateToTask(data.id, data.action);
          }
          break;
        case 'house':
          this.navigateToHouse(data.action);
          break;
        case 'profile':
          this.navigateToProfile(data.action);
          break;
        case 'auth':
          this.navigateToAuth(data.params);
          break;
      }
    } catch (error) {
      console.error('Error navigating to deep link:', error);
    }
  }

  /**
   * Navigate to task screen
   */
  private navigateToTask(taskId: string, action: string = 'view') {
    switch (action) {
      case 'edit':
        router.push(`/tasks/${taskId}/edit`);
        break;
      case 'complete':
        router.push(`/tasks/${taskId}?action=complete`);
        break;
      default:
        router.push(`/tasks/${taskId}`);
    }
  }

  /**
   * Navigate to house screen
   */
  private navigateToHouse(action: string = 'view') {
    switch (action) {
      case 'edit':
        router.push('/house?action=edit');
        break;
      default:
        router.push('/house');
    }
  }

  /**
   * Navigate to profile screen
   */
  private navigateToProfile(action: string = 'view') {
    switch (action) {
      case 'edit':
        router.push('/profile?action=edit');
        break;
      default:
        router.push('/profile');
    }
  }

  /**
   * Navigate to auth screen
   */
  private navigateToAuth(params: Record<string, string> = {}) {
    const { screen = 'login' } = params;
    router.push(`/(auth)/${screen}`);
  }

  /**
   * Generate deep link URL
   */
  generateDeepLink(data: DeepLinkData): string {
    const baseUrl = 'taskplan://';

    switch (data.type) {
      case 'task':
        if (data.id) {
          return `${baseUrl}task/${data.id}${data.action ? `?action=${data.action}` : ''}`;
        }
        break;
      case 'house':
        return `${baseUrl}house${data.action ? `?action=${data.action}` : ''}`;
      case 'profile':
        return `${baseUrl}profile${data.action ? `?action=${data.action}` : ''}`;
      case 'auth':
        return `${baseUrl}auth${data.params ? `?${new URLSearchParams(data.params).toString()}` : ''}`;
    }

    return baseUrl;
  }

  /**
   * Share deep link for task
   */
  generateTaskShareLink(taskId: string, action: string = 'view'): string {
    return this.generateDeepLink({
      type: 'task',
      id: taskId,
      action: action as 'view' | 'edit' | 'complete',
    });
  }

  /**
   * Share deep link for house
   */
  generateHouseShareLink(action: string = 'view'): string {
    return this.generateDeepLink({
      type: 'house',
      action: action as 'view' | 'edit',
    });
  }

  /**
   * Check if URL is a valid deep link
   */
  isValidDeepLink(url: string): boolean {
    try {
      const parsed = Linking.parse(url);
      return parsed.scheme === 'taskplan';
    } catch {
      return false;
    }
  }

  /**
   * Cleanup deep link listeners
   */
  cleanup() {
    this.isInitialized = false;
  }
}

// Singleton instance
export const deepLinkService = new DeepLinkService();

/**
 * React hook for deep link handling
 */
export const useDeepLinks = () => {
  const initialize = () => deepLinkService.initialize();
  const generateTaskLink = (taskId: string, action?: string) =>
    deepLinkService.generateTaskShareLink(taskId, action);
  const generateHouseLink = (action?: string) =>
    deepLinkService.generateHouseShareLink(action);
  const isValidLink = (url: string) => deepLinkService.isValidDeepLink(url);

  return {
    initialize,
    generateTaskLink,
    generateHouseLink,
    isValidLink,
  };
};
