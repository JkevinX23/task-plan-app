import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

export interface ConnectivityState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string | null;
  isOffline: boolean;
}

class ConnectivityService {
  private listeners: Set<(state: ConnectivityState) => void> = new Set();
  private currentState: ConnectivityState = {
    isConnected: false,
    isInternetReachable: null,
    type: null,
    isOffline: true,
  };

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // Get initial state
    const state = await NetInfo.fetch();
    this.updateState(state);

    // Listen for connectivity changes
    NetInfo.addEventListener(this.handleConnectivityChange);
  }

  private handleConnectivityChange = (state: any) => {
    this.updateState(state);
    this.notifyListeners();
  };

  private updateState(state: any) {
    this.currentState = {
      isConnected: state.isConnected ?? false,
      isInternetReachable: state.isInternetReachable,
      type: state.type,
      isOffline: !state.isConnected || state.isInternetReachable === false,
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.currentState);
      } catch (error) {
        console.error('Error in connectivity listener:', error);
      }
    });
  }

  /**
   * Subscribe to connectivity changes
   */
  subscribe(listener: (state: ConnectivityState) => void) {
    this.listeners.add(listener);

    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Get current connectivity state
   */
  getCurrentState(): ConnectivityState {
    return { ...this.currentState };
  }

  /**
   * Check if device is online
   */
  isOnline(): boolean {
    return !this.currentState.isOffline;
  }

  /**
   * Check if device is offline
   */
  isOffline(): boolean {
    return this.currentState.isOffline;
  }

  /**
   * Get connection type
   */
  getConnectionType(): string | null {
    return this.currentState.type;
  }

  /**
   * Force refresh connectivity state
   */
  async refresh() {
    const state = await NetInfo.fetch();
    this.updateState(state);
    this.notifyListeners();
  }

  /**
   * Cleanup listeners
   */
  cleanup() {
    this.listeners.clear();
  }
}

// Singleton instance
export const connectivityService = new ConnectivityService();

/**
 * React hook for connectivity state
 */
export const useConnectivity = () => {
  const [state, setState] = useState<ConnectivityState>(
    connectivityService.getCurrentState()
  );

  useEffect(() => {
    const unsubscribe = connectivityService.subscribe(setState);
    return unsubscribe;
  }, []);

  return state;
};

/**
 * React hook for online/offline status
 */
export const useOnlineStatus = () => {
  const { isOffline } = useConnectivity();
  return !isOffline;
};
