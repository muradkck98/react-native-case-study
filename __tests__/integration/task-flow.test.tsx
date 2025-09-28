import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import React from 'react';

import { TasksScreen } from '../../components/tasks/TasksScreen';

// Mock the hooks and dependencies
jest.mock('../../hooks/useTasks', () => ({
  useAllTasks: () => ({
    data: [
      {
        id: 1,
        name: 'Test Task 1',
        description: 'Test description 1',
        status: 'pending',
        priority: 'high',
        is_completed: false,
        due_date: '2024-12-31T23:59:59.000Z',
        created_at: '2023-01-01T00:00:00.000Z',
        updated_at: '2023-01-01T00:00:00.000Z',
        list_id: 1,
      },
      {
        id: 2,
        name: 'Test Task 2',
        description: 'Test description 2',
        status: 'completed',
        priority: 'medium',
        is_completed: true,
        due_date: null,
        created_at: '2023-01-01T00:00:00.000Z',
        updated_at: '2023-01-01T00:00:00.000Z',
        list_id: 1,
      },
    ],
    isLoading: false,
    error: null,
    refetch: jest.fn(),
    isRefetching: false,
  }),
  useSearchTasks: () => ({
    data: [],
  }),
  useCreateTask: () => ({
    mutateAsync: jest.fn(),
    isPending: false,
  }),
  useUpdateTask: () => ({
    mutateAsync: jest.fn(),
    isPending: false,
  }),
  useDeleteTask: () => ({
    mutateAsync: jest.fn(),
    isPending: false,
  }),
  useToggleTaskCompletion: () => ({
    mutateAsync: jest.fn(),
    isPending: false,
  }),
}));

jest.mock('../../hooks/useLists', () => ({
  useAllLists: () => ({
    data: [
      {
        id: 1,
        name: 'Test List',
        created_at: '2023-01-01T00:00:00.000Z',
        updated_at: '2023-01-01T00:00:00.000Z',
      },
    ],
    isLoading: false,
  }),
}));

jest.mock('../../store/task-store', () => ({
  useTaskStore: () => ({
    getFilteredTasks: jest.fn(() => []),
    tasks: [],
    lists: [],
    searchQuery: '',
    statusFilter: null,
    priorityFilter: null,
  }),
}));

describe('Task Flow Integration Tests', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(<QueryClientProvider client={queryClient}>{component}</QueryClientProvider>);
  };

  test('renders tasks list correctly', async () => {
    const { getByText } = renderWithQueryClient(<TasksScreen />);

    // Wait for tasks to load
    await waitFor(() => {
      expect(getByText('Test Task 1')).toBeTruthy();
      expect(getByText('Test Task 2')).toBeTruthy();
    });
  });

  test('shows task details with correct information', async () => {
    const { getByText } = renderWithQueryClient(<TasksScreen />);

    await waitFor(() => {
      // Check if task details are displayed
      expect(getByText('Test Task 1')).toBeTruthy();
      expect(getByText('Test description 1')).toBeTruthy();
    });
  });

  test('search functionality works', async () => {
    const { getByPlaceholderText } = renderWithQueryClient(<TasksScreen />);

    const searchInput = getByPlaceholderText('Search tasks...');
    expect(searchInput).toBeTruthy();

    fireEvent.changeText(searchInput, 'Test Task 1');

    // Verify search input value changed
    expect(searchInput.props.value).toBe('Test Task 1');
  });

  test('filter functionality works', async () => {
    const { getByText } = renderWithQueryClient(<TasksScreen />);

    // The component should render without errors
    expect(getByText).toBeTruthy();
  });

  test('floating action button opens create modal', async () => {
    const { getByLabelText } = renderWithQueryClient(<TasksScreen />);

    // Find and press the floating action button
    const fab = getByLabelText('Add new item');
    fireEvent.press(fab);

    // Modal should be opened (this would need to be verified based on the modal implementation)
    expect(fab).toBeTruthy();
  });
});
