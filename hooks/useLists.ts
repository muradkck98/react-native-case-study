import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { CreateListInput, UpdateListInput } from '@/lib/validation';
import {
  getAllLists,
  getListById,
  createList,
  updateList,
  deleteList,
  searchListsByName,
  getRecentLists,
} from '@/queries/lists';
import { useTaskStore } from '@/store/task-store';

// Query keys
export const listKeys = {
  all: ['lists'] as const,
  details: () => [...listKeys.all, 'detail'] as const,
  detail: (id: number) => [...listKeys.details(), id] as const,
  search: (term: string) => [...listKeys.all, 'search', term] as const,
  recent: (limit: number) => [...listKeys.all, 'recent', limit] as const,
};

// Get all lists
export const useAllLists = () => {
  const { setLists, setLoading, setError } = useTaskStore();

  return useQuery({
    queryKey: listKeys.all,
    queryFn: async () => {
      try {
        setLoading(true);
        setError(null);
        const lists = await getAllLists();
        setLists(lists);
        return lists;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch lists';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    staleTime: 60000, // 1 minute
  });
};

// Get list by ID
export const useList = (id: number) => {
  return useQuery({
    queryKey: listKeys.detail(id),
    queryFn: () => getListById(id),
    enabled: !!id,
  });
};

// Search lists
export const useSearchLists = (searchTerm: string) => {
  return useQuery({
    queryKey: listKeys.search(searchTerm),
    queryFn: () => searchListsByName(searchTerm),
    enabled: !!searchTerm && searchTerm.length > 0,
  });
};

// Get recent lists
export const useRecentLists = (limit: number = 5) => {
  return useQuery({
    queryKey: listKeys.recent(limit),
    queryFn: () => getRecentLists(limit),
  });
};

// Create list mutation with optimistic updates
export const useCreateList = () => {
  const queryClient = useQueryClient();
  const { addList, setLoading, setError } = useTaskStore();

  return useMutation({
    mutationFn: async (listData: CreateListInput) => {
      setLoading(true);
      setError(null);
      return createList(listData.name);
    },
    onMutate: async (newList) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: listKeys.all });

      // Snapshot the previous value
      const previousLists = queryClient.getQueryData(listKeys.all);

      // Optimistically update the cache
      const optimisticList = {
        id: Date.now(), // Temporary ID
        ...newList,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      queryClient.setQueryData(listKeys.all, (old: any) =>
        old ? [...old, optimisticList] : [optimisticList]
      );

      // Update store optimistically
      addList(optimisticList as any);

      return { previousLists, optimisticList };
    },
    onError: (err, newList, context) => {
      // Rollback on error
      if (context?.previousLists) {
        queryClient.setQueryData(listKeys.all, context.previousLists);
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create list';
      setError(errorMessage);
    },
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: listKeys.all });
      setError(null);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
};

// Update list mutation with optimistic updates
export const useUpdateList = () => {
  const queryClient = useQueryClient();
  const { updateList: updateListStore, setLoading, setError } = useTaskStore();

  return useMutation({
    mutationFn: async ({ id, name }: UpdateListInput) => {
      setLoading(true);
      setError(null);
      return updateList(id, name);
    },
    onMutate: async ({ id, name }) => {
      await queryClient.cancelQueries({ queryKey: listKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: listKeys.all });

      const previousList = queryClient.getQueryData(listKeys.detail(id));
      const previousLists = queryClient.getQueryData(listKeys.all);

      const updatedFields = { name, updated_at: new Date().toISOString() };

      // Optimistically update single list
      queryClient.setQueryData(listKeys.detail(id), (old: any) =>
        old ? { ...old, ...updatedFields } : null
      );

      // Optimistically update lists array
      queryClient.setQueryData(listKeys.all, (old: any) =>
        old ? old.map((list: any) => (list.id === id ? { ...list, ...updatedFields } : list)) : []
      );

      // Update store optimistically
      updateListStore(id, updatedFields);

      return { previousList, previousLists };
    },
    onError: (err, { id }, context) => {
      if (context?.previousList) {
        queryClient.setQueryData(listKeys.detail(id), context.previousList);
      }
      if (context?.previousLists) {
        queryClient.setQueryData(listKeys.all, context.previousLists);
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update list';
      setError(errorMessage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: listKeys.all });
      setError(null);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
};

// Delete list mutation with optimistic updates
export const useDeleteList = () => {
  const queryClient = useQueryClient();
  const { removeList, setLoading, setError } = useTaskStore();

  return useMutation({
    mutationFn: async (id: number) => {
      setLoading(true);
      setError(null);
      return deleteList(id);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: listKeys.all });

      const previousLists = queryClient.getQueryData(listKeys.all);

      // Optimistically remove from cache
      queryClient.setQueryData(listKeys.all, (old: any) =>
        old ? old.filter((list: any) => list.id !== id) : []
      );

      // Remove from store optimistically (this will also remove associated tasks)
      removeList(id);

      return { previousLists };
    },
    onError: (err, id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(listKeys.all, context.previousLists);
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete list';
      setError(errorMessage);
    },
    onSuccess: () => {
      // Invalidate both lists and tasks queries since deleting a list affects tasks
      queryClient.invalidateQueries({ queryKey: listKeys.all });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setError(null);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
};

// Custom hook for getting lists with task counts
export const useListsWithTaskCounts = () => {
  const { data: lists } = useAllLists();
  const { getListWithTasksCount } = useTaskStore();

  return {
    data: lists ? getListWithTasksCount() : [],
    isLoading: false, // Since it's computed from store
  };
};
