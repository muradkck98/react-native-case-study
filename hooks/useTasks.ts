import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { CreateTaskInput, UpdateTaskInput } from '@/lib/validation';
import {
  getAllTasks,
  getTaskById,
  getTasksByListId,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
  searchTasksByName,
  getTasksByStatus,
  getTasksByPriority,
  getUpcomingTasks,
  getCompletedTasks,
} from '@/queries/tasks';
import { useTaskStore } from '@/store/task-store';

// Query keys
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters: string) => [...taskKeys.lists(), { filters }] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: number) => [...taskKeys.details(), id] as const,
  search: (term: string) => [...taskKeys.all, 'search', term] as const,
  status: (status: string) => [...taskKeys.all, 'status', status] as const,
  priority: (priority: string) => [...taskKeys.all, 'priority', priority] as const,
  upcoming: () => [...taskKeys.all, 'upcoming'] as const,
  completed: () => [...taskKeys.all, 'completed'] as const,
  byListId: (listId: number) => [...taskKeys.all, 'byListId', listId] as const,
};

// Get all tasks
export const useAllTasks = () => {
  const { setTasks, setLoading, setError } = useTaskStore();

  return useQuery({
    queryKey: taskKeys.all,
    queryFn: async () => {
      try {
        setLoading(true);
        setError(null);
        const tasks = await getAllTasks();
        setTasks(tasks);
        return tasks;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch tasks';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    staleTime: 30000, // 30 seconds
  });
};

// Get task by ID
export const useTask = (id: number) => {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => getTaskById(id),
    enabled: !!id,
  });
};

// Get tasks by list ID
export const useTasksByListId = (listId: number) => {
  return useQuery({
    queryKey: taskKeys.byListId(listId),
    queryFn: () => getTasksByListId(listId),
    enabled: !!listId,
  });
};

// Search tasks
export const useSearchTasks = (searchTerm: string) => {
  return useQuery({
    queryKey: taskKeys.search(searchTerm),
    queryFn: () => searchTasksByName(searchTerm),
    enabled: !!searchTerm && searchTerm.length > 0,
  });
};

// Get tasks by status
export const useTasksByStatus = (status: string) => {
  return useQuery({
    queryKey: taskKeys.status(status),
    queryFn: () => getTasksByStatus(status),
    enabled: !!status,
  });
};

// Get tasks by priority
export const useTasksByPriority = (priority: string) => {
  return useQuery({
    queryKey: taskKeys.priority(priority),
    queryFn: () => getTasksByPriority(priority),
    enabled: !!priority,
  });
};

// Get upcoming tasks
export const useUpcomingTasks = () => {
  return useQuery({
    queryKey: taskKeys.upcoming(),
    queryFn: getUpcomingTasks,
  });
};

// Get completed tasks
export const useCompletedTasks = () => {
  return useQuery({
    queryKey: taskKeys.completed(),
    queryFn: getCompletedTasks,
  });
};

// Create task mutation with optimistic updates
export const useCreateTask = () => {
  const queryClient = useQueryClient();
  const { addTask, setLoading, setError } = useTaskStore();

  return useMutation({
    mutationFn: async (taskData: CreateTaskInput) => {
      setLoading(true);
      setError(null);
      return createTask(taskData);
    },
    onMutate: async (newTask) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData(taskKeys.all);

      // Optimistically update the cache
      const optimisticTask = {
        id: Date.now(), // Temporary ID
        ...newTask,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_completed: newTask.is_completed ?? false,
        status: newTask.status ?? 'pending',
        priority: newTask.priority ?? 'medium',
      };

      queryClient.setQueryData(taskKeys.all, (old: any) =>
        old ? [...old, optimisticTask] : [optimisticTask]
      );

      // Update store optimistically
      addTask(optimisticTask as any);

      return { previousTasks, optimisticTask };
    },
    onError: (err, newTask, context) => {
      // Rollback on error
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.all, context.previousTasks);
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task';
      setError(errorMessage);
    },
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      setError(null);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
};

// Update task mutation with optimistic updates
export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  const { updateTask: updateTaskStore, setLoading, setError } = useTaskStore();

  return useMutation({
    mutationFn: async ({ id, ...taskData }: UpdateTaskInput) => {
      setLoading(true);
      setError(null);
      return updateTask(id, taskData);
    },
    onMutate: async ({ id, ...updatedTask }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      const previousTask = queryClient.getQueryData(taskKeys.detail(id));
      const previousTasks = queryClient.getQueryData(taskKeys.all);

      // Optimistically update single task
      queryClient.setQueryData(taskKeys.detail(id), (old: any) =>
        old ? { ...old, ...updatedTask, updated_at: new Date().toISOString() } : null
      );

      // Optimistically update tasks list
      queryClient.setQueryData(taskKeys.all, (old: any) =>
        old
          ? old.map((task: any) =>
              task.id === id
                ? { ...task, ...updatedTask, updated_at: new Date().toISOString() }
                : task
            )
          : []
      );

      // Update store optimistically
      updateTaskStore(id, { ...updatedTask, updated_at: new Date().toISOString() });

      return { previousTask, previousTasks };
    },
    onError: (err, { id }, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(taskKeys.detail(id), context.previousTask);
      }
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.all, context.previousTasks);
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task';
      setError(errorMessage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      setError(null);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
};

// Delete task mutation with optimistic updates
export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  const { removeTask, setLoading, setError } = useTaskStore();

  return useMutation({
    mutationFn: async (id: number) => {
      setLoading(true);
      setError(null);
      return deleteTask(id);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      const previousTasks = queryClient.getQueryData(taskKeys.all);

      // Optimistically remove from cache
      queryClient.setQueryData(taskKeys.all, (old: any) =>
        old ? old.filter((task: any) => task.id !== id) : []
      );

      // Remove from store optimistically
      removeTask(id);

      return { previousTasks };
    },
    onError: (err, id, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.all, context.previousTasks);
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete task';
      setError(errorMessage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      setError(null);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
};

// Toggle task completion
export const useToggleTaskCompletion = () => {
  const queryClient = useQueryClient();
  const { updateTask: updateTaskStore, setLoading, setError } = useTaskStore();

  return useMutation({
    mutationFn: async ({ id, isCompleted }: { id: number; isCompleted: boolean }) => {
      setLoading(true);
      setError(null);
      return toggleTaskCompletion(id, isCompleted);
    },
    onMutate: async ({ id, isCompleted }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      const previousTasks = queryClient.getQueryData(taskKeys.all);

      // Optimistically update
      queryClient.setQueryData(taskKeys.all, (old: any) =>
        old
          ? old.map((task: any) =>
              task.id === id
                ? {
                    ...task,
                    is_completed: isCompleted,
                    status: isCompleted ? 'completed' : 'pending',
                    updated_at: new Date().toISOString(),
                  }
                : task
            )
          : []
      );

      // Update store optimistically
      updateTaskStore(id, {
        is_completed: isCompleted,
        status: isCompleted ? 'completed' : 'pending',
        updated_at: new Date().toISOString(),
      });

      return { previousTasks };
    },
    onError: (err, { id }, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.all, context.previousTasks);
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to toggle task completion';
      setError(errorMessage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      setError(null);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
};
