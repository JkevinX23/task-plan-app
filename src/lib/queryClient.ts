import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CACHE_CONFIG } from '@/constants';

/**
 * AsyncStorage persister for React Query
 * Persists cache to AsyncStorage for offline support
 */
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'taskplan-cache',
  throttleTime: 1000, // Throttle writes to avoid excessive storage operations
});

/**
 * React Query client configuration
 * Handles caching, persistence, and error handling
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache configuration
      staleTime: CACHE_CONFIG.STALE_TIME,
      gcTime: CACHE_CONFIG.CACHE_TIME, // Previously cacheTime
      refetchOnWindowFocus: CACHE_CONFIG.REFETCH_ON_WINDOW_FOCUS,
      refetchOnReconnect: CACHE_CONFIG.REFETCH_ON_RECONNECT,

      // Retry configuration
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }

        // Retry up to 3 times for other errors
        return failureCount < 3;
      },

      // Retry delay with exponential backoff
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Network mode
      networkMode: 'offlineFirst',
    },

    mutations: {
      // Retry configuration for mutations
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }

        // Retry up to 2 times for mutations
        return failureCount < 2;
      },

      // Retry delay for mutations
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000),

      // Network mode
      networkMode: 'offlineFirst',
    },
  },
});

/**
 * Persist cache to AsyncStorage
 * This enables offline support by persisting cached data
 */
export const persistQueryClient = async () => {
  try {
    // The persister is automatically used by PersistQueryClientProvider
    console.log(
      'Query client persistence is handled by PersistQueryClientProvider'
    );
  } catch (error) {
    console.error('Failed to persist query client:', error);
  }
};

/**
 * Restore cache from AsyncStorage
 * This restores cached data when the app starts
 */
export const restoreQueryClient = async () => {
  try {
    // The persister is automatically used by PersistQueryClientProvider
    console.log(
      'Query client restoration is handled by PersistQueryClientProvider'
    );
  } catch (error) {
    console.error('Failed to restore query client:', error);
  }
};

/**
 * Clear all cached data
 * Useful for logout or when user wants to clear cache
 */
export const clearQueryCache = async () => {
  try {
    queryClient.clear();
    await asyncStoragePersister.removeClient();
  } catch (error) {
    console.error('Failed to clear query cache:', error);
  }
};

/**
 * Invalidate specific queries
 * Useful for refreshing data after mutations
 */
export const invalidateQueries = (queryKey: string[]) => {
  queryClient.invalidateQueries({ queryKey });
};

/**
 * Set query data optimistically
 * Useful for optimistic updates
 */
export const setQueryData = <T>(queryKey: string[], data: T) => {
  queryClient.setQueryData(queryKey, data);
};

/**
 * Get query data
 * Useful for accessing cached data
 */
export const getQueryData = <T>(queryKey: string[]): T | undefined => {
  return queryClient.getQueryData<T>(queryKey);
};

/**
 * Prefetch query data
 * Useful for prefetching data that will be needed soon
 */
export const prefetchQuery = async <T>(
  queryKey: string[],
  queryFn: () => Promise<T>,
  options?: {
    staleTime?: number;
  }
) => {
  await queryClient.prefetchQuery({
    queryKey,
    queryFn,
    staleTime: options?.staleTime || 0,
  });
};

/**
 * Cancel all queries
 * Useful for cleanup or when user navigates away
 */
export const cancelAllQueries = () => {
  queryClient.cancelQueries();
};

/**
 * Get query status
 * Useful for checking if a query is loading, error, or success
 */
export const getQueryStatus = (queryKey: string[]) => {
  return queryClient.getQueryState(queryKey);
};

/**
 * Subscribe to query changes
 * Useful for real-time updates
 */
export const subscribeToQuery = (
  queryKey: string[],
  callback: (data: any) => void
) => {
  return queryClient.getQueryCache().subscribe(event => {
    if (event.query.queryKey.join(',') === queryKey.join(',')) {
      callback(event.query.state.data);
    }
  });
};
