import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Task {
  id: number;
  name: string;
  description?: string;
  image?: string;
  status: string;
  priority: string;
  is_completed: boolean;
  due_date?: string;
  created_at: string;
  updated_at: string;
  list_id: number;
}

export interface List {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface TaskState {
  tasks: Task[];
  lists: List[];
  selectedListId: number | null;
  searchQuery: string;
  statusFilter: string | null;
  priorityFilter: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setTasks: (tasks: Task[]) => void;
  setLists: (lists: List[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: number, task: Partial<Task>) => void;
  removeTask: (id: number) => void;
  addList: (list: List) => void;
  updateList: (id: number, list: Partial<List>) => void;
  removeList: (id: number) => void;
  setSelectedListId: (id: number | null) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: string | null) => void;
  setPriorityFilter: (priority: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearFilters: () => void;

  // Computed getters
  getFilteredTasks: () => Task[];
  getTasksByListId: (listId: number) => Task[];
  getTasksCount: () => number;
  getCompletedTasksCount: () => number;
  getListWithTasksCount: () => (List & { tasksCount: number })[];
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      lists: [],
      selectedListId: null,
      searchQuery: '',
      statusFilter: null,
      priorityFilter: null,
      isLoading: false,
      error: null,

      setTasks: (tasks) => set({ tasks }),
      setLists: (lists) => set({ lists }),

      addTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, task],
        })),

      updateTask: (id, updatedTask) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === id ? { ...task, ...updatedTask } : task)),
        })),

      removeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      addList: (list) =>
        set((state) => ({
          lists: [...state.lists, list],
        })),

      updateList: (id, updatedList) =>
        set((state) => ({
          lists: state.lists.map((list) => (list.id === id ? { ...list, ...updatedList } : list)),
        })),

      removeList: (id) =>
        set((state) => ({
          lists: state.lists.filter((list) => list.id !== id),
          tasks: state.tasks.filter((task) => task.list_id !== id),
          selectedListId: state.selectedListId === id ? null : state.selectedListId,
        })),

      setSelectedListId: (id) => set({ selectedListId: id }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setStatusFilter: (status) => set({ statusFilter: status }),
      setPriorityFilter: (priority) => set({ priorityFilter: priority }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),

      clearFilters: () =>
        set({
          searchQuery: '',
          statusFilter: null,
          priorityFilter: null,
        }),

      getFilteredTasks: () => {
        const state = get();
        let filteredTasks = state.tasks;

        // Filter by selected list
        if (state.selectedListId !== null) {
          filteredTasks = filteredTasks.filter((task) => task.list_id === state.selectedListId);
        }

        // Filter by search query
        if (state.searchQuery) {
          filteredTasks = filteredTasks.filter(
            (task) =>
              task.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
              (task.description &&
                task.description.toLowerCase().includes(state.searchQuery.toLowerCase()))
          );
        }

        // Filter by status
        if (state.statusFilter) {
          filteredTasks = filteredTasks.filter((task) => task.status === state.statusFilter);
        }

        // Filter by priority
        if (state.priorityFilter) {
          filteredTasks = filteredTasks.filter((task) => task.priority === state.priorityFilter);
        }

        return filteredTasks;
      },

      getTasksByListId: (listId) => {
        const state = get();
        return state.tasks.filter((task) => task.list_id === listId);
      },

      getTasksCount: () => {
        const state = get();
        return state.tasks.length;
      },

      getCompletedTasksCount: () => {
        const state = get();
        return state.tasks.filter((task) => task.is_completed).length;
      },

      getListWithTasksCount: () => {
        const state = get();
        return state.lists.map((list) => ({
          ...list,
          tasksCount: state.tasks.filter((task) => task.list_id === list.id).length,
        }));
      },
    }),
    {
      name: 'task-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        selectedListId: state.selectedListId,
        searchQuery: state.searchQuery,
        statusFilter: state.statusFilter,
        priorityFilter: state.priorityFilter,
      }),
    }
  )
);
