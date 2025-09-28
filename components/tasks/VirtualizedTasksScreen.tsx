import { useLocalSearchParams, Stack } from 'expo-router';
import React, { useState, useMemo, useCallback } from 'react';
import { View, VirtualizedList, RefreshControl } from 'react-native';

import { CreateTaskModal } from './CreateTaskModal';
import { EditTaskModal } from './EditTaskModal';
import { TaskFilters } from './TaskFilters';
import { TaskItem } from './TaskItem';

import {
  LoadingSpinner,
  ErrorMessage,
  EmptyState,
  Input,
  FloatingActionButton,
} from '@/components/ui';
import { useAllTasks, useAllLists, useSearchTasks } from '@/hooks';
import { Task } from '@/store/task-store';

export const VirtualizedTasksScreen: React.FC = () => {
  const { listId, listName } = useLocalSearchParams<{
    listId?: string;
    listName?: string;
  }>();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);
  const [showCompletedOnly, setShowCompletedOnly] = useState(false);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Fetch data
  const {
    data: tasks,
    isLoading: isLoadingTasks,
    error: tasksError,
    refetch: refetchTasks,
    isRefetching: isRefetchingTasks,
  } = useAllTasks();

  const { data: lists, isLoading: isLoadingLists } = useAllLists();

  const { data: searchResults } = useSearchTasks(searchQuery);

  // Memoized filtered tasks
  const filteredTasks = useMemo(() => {
    let result = searchQuery ? searchResults || [] : tasks || [];

    // Filter by list if specified
    if (listId) {
      result = result.filter((task) => task.list_id === parseInt(listId));
    }

    // Filter by status
    if (statusFilter) {
      result = result.filter((task) => task.status === statusFilter);
    }

    // Filter by priority
    if (priorityFilter) {
      result = result.filter((task) => task.priority === priorityFilter);
    }

    // Filter by completion status
    if (showCompletedOnly) {
      result = result.filter((task) => task.is_completed);
    }

    // Sort by priority and due date
    return result.sort((a, b) => {
      // First sort by completion status (incomplete first)
      if (a.is_completed !== b.is_completed) {
        return a.is_completed ? 1 : -1;
      }

      // Then sort by priority
      const priorityOrder = ['urgent', 'high', 'medium', 'low'];
      const aPriorityIndex = priorityOrder.indexOf(a.priority);
      const bPriorityIndex = priorityOrder.indexOf(b.priority);

      if (aPriorityIndex !== bPriorityIndex) {
        return aPriorityIndex - bPriorityIndex;
      }

      // Finally sort by due date
      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }

      if (a.due_date && !b.due_date) return -1;
      if (!a.due_date && b.due_date) return 1;

      return 0;
    });
  }, [tasks, searchResults, searchQuery, listId, statusFilter, priorityFilter, showCompletedOnly]);

  // Memoized callbacks
  const handleEditTask = useCallback((task: Task) => {
    setSelectedTask(task);
    setIsEditModalVisible(true);
  }, []);

  const handleClearFilters = useCallback(() => {
    setStatusFilter(null);
    setPriorityFilter(null);
    setShowCompletedOnly(false);
    setSearchQuery('');
  }, []);

  const handleCreateSuccess = useCallback(() => {
    refetchTasks();
  }, [refetchTasks]);

  const handleEditSuccess = useCallback(() => {
    refetchTasks();
  }, [refetchTasks]);

  // VirtualizedList configuration
  const getItem = useCallback((data: Task[], index: number) => data[index], []);
  const getItemCount = useCallback((data: Task[]) => data?.length || 0, []);
  const keyExtractor = useCallback((item: Task) => item.id.toString(), []);

  const renderItem = useCallback(
    ({ item }: { item: Task }) => <TaskItem task={item} onEdit={() => handleEditTask(item)} />,
    [handleEditTask]
  );

  const renderHeader = useCallback(
    () => (
      <View>
        {/* Search Bar */}
        <View className="bg-white px-4 pb-2 pt-4">
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon="search"
            rightIcon={searchQuery ? 'close' : undefined}
            onRightIconPress={() => setSearchQuery('')}
          />
        </View>

        {/* Filters */}
        <TaskFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          onClearFilters={handleClearFilters}
          showCompletedOnly={showCompletedOnly}
          onToggleCompletedOnly={() => setShowCompletedOnly(!showCompletedOnly)}
        />
      </View>
    ),
    [searchQuery, statusFilter, priorityFilter, showCompletedOnly, handleClearFilters]
  );

  const renderEmpty = useCallback(() => {
    if (searchQuery || statusFilter || priorityFilter || showCompletedOnly) {
      return (
        <EmptyState
          icon="search-outline"
          title="No tasks found"
          description="Try adjusting your search or filters"
          actionText="Clear Filters"
          onAction={handleClearFilters}
          variant="compact"
        />
      );
    }

    if (listId) {
      return (
        <EmptyState
          icon="checkbox-outline"
          title="No tasks in this list"
          description={`Add your first task to "${listName}"`}
          actionText="Add Task"
          onAction={() => setIsCreateModalVisible(true)}
        />
      );
    }

    return (
      <EmptyState
        icon="checkbox-outline"
        title="No tasks yet"
        description="Create your first task to get started"
        actionText="Add Task"
        onAction={() => setIsCreateModalVisible(true)}
      />
    );
  }, [
    searchQuery,
    statusFilter,
    priorityFilter,
    showCompletedOnly,
    listId,
    listName,
    handleClearFilters,
  ]);

  const isLoading = isLoadingTasks || isLoadingLists;
  const error = tasksError;

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading tasks..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        title="Failed to Load Tasks"
        message={error instanceof Error ? error.message : 'Something went wrong'}
        onRetry={refetchTasks}
      />
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <Stack.Screen
        options={{
          title: listName || 'All Tasks',
          headerStyle: { backgroundColor: '#ffffff' },
          headerTintColor: '#1f2937',
        }}
      />

      <VirtualizedList
        data={filteredTasks}
        initialNumToRender={15}
        maxToRenderPerBatch={15}
        windowSize={15}
        removeClippedSubviews
        getItemCount={getItemCount}
        getItem={getItem}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 0,
          paddingBottom: 100, // Extra space for FAB
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingTasks}
            onRefresh={refetchTasks}
            colors={['#3b82f6']}
            tintColor="#3b82f6"
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <FloatingActionButton
        icon="add"
        onPress={() => setIsCreateModalVisible(true)}
        position="bottom-right"
      />

      {/* Modals */}
      <CreateTaskModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
        onSuccess={handleCreateSuccess}
        defaultListId={listId ? parseInt(listId) : undefined}
        availableLists={lists || []}
      />

      <EditTaskModal
        visible={isEditModalVisible}
        task={selectedTask}
        onClose={() => {
          setIsEditModalVisible(false);
          setSelectedTask(null);
        }}
        onSuccess={handleEditSuccess}
        availableLists={lists || []}
      />
    </View>
  );
};
