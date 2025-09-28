import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (previously cacheTime)
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
    },
  },
});

// Offline support - persist queries to AsyncStorage
export const persistQueryClient = async () => {
  try {
    const queryCache = queryClient.getQueryCache();
    const data = queryCache.getAll().map((query) => ({
      queryKey: query.queryKey,
      queryHash: query.queryHash,
      data: query.state.data,
      dataUpdatedAt: query.state.dataUpdatedAt,
    }));

    await AsyncStorage.setItem('react-query-cache', JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to persist query cache:', error);
  }
};

export const restoreQueryClient = async () => {
  try {
    const cachedData = await AsyncStorage.getItem('react-query-cache');
    if (cachedData) {
      const queries = JSON.parse(cachedData);
      queries.forEach((query: any) => {
        queryClient.setQueryData(query.queryKey, query.data);
      });
    }
  } catch (error) {
    console.warn('Failed to restore query cache:', error);
  }
};
