import { useRouter } from 'expo-router';
import React, { useState, useMemo, useCallback } from 'react';
import { View, VirtualizedList, RefreshControl } from 'react-native';

import { CreateListModal } from './CreateListModal';
import { EditListModal } from './EditListModal';
import { ListItem } from './ListItem';

import {
  LoadingSpinner,
  ErrorMessage,
  EmptyState,
  Input,
  FloatingActionButton,
} from '@/components/ui';
import { useAllLists, useSearchLists } from '@/hooks';
import { useTaskStore, List } from '@/store/task-store';

interface ListItemData extends List {
  tasksCount: number;
}

export const VirtualizedListsScreen: React.FC = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedList, setSelectedList] = useState<List | null>(null);

  const { getListWithTasksCount } = useTaskStore();

  // Fetch lists data
  const { data: lists, isLoading, error, refetch, isRefetching } = useAllLists();

  // Search lists
  const { data: searchResults } = useSearchLists(searchQuery);

  // Memoized filtered data
  const filteredData = useMemo(() => {
    const displayLists = searchQuery ? searchResults : lists;
    return displayLists
      ? getListWithTasksCount().filter((list) => displayLists.some((dl) => dl.id === list.id))
      : [];
  }, [lists, searchResults, searchQuery, getListWithTasksCount]);

  // Memoized callbacks
  const handleListPress = useCallback(
    (list: List) => {
      router.push({
        pathname: '/tasks',
        params: { listId: list.id, listName: list.name },
      });
    },
    [router]
  );

  const handleEditList = useCallback((list: List) => {
    setSelectedList(list);
    setIsEditModalVisible(true);
  }, []);

  const handleCreateSuccess = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleEditSuccess = useCallback(() => {
    refetch();
  }, [refetch]);

  // VirtualizedList configuration
  const getItem = useCallback((data: ListItemData[], index: number) => data[index], []);
  const getItemCount = useCallback((data: ListItemData[]) => data?.length || 0, []);
  const keyExtractor = useCallback((item: ListItemData) => item.id.toString(), []);

  const renderItem = useCallback(
    ({ item }: { item: ListItemData }) => (
      <ListItem
        list={item}
        onPress={() => handleListPress(item)}
        onEdit={() => handleEditList(item)}
      />
    ),
    [handleListPress, handleEditList]
  );

  const renderHeader = useCallback(
    () => (
      <View className="bg-white px-4 pb-2 pt-4">
        <Input
          placeholder="Search lists..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon="search"
          rightIcon={searchQuery ? 'close' : undefined}
          onRightIconPress={() => setSearchQuery('')}
        />
      </View>
    ),
    [searchQuery]
  );

  const renderEmpty = useCallback(() => {
    if (searchQuery) {
      return (
        <EmptyState
          icon="search-outline"
          title="No lists found"
          description={`No lists match "${searchQuery}"`}
          variant="compact"
        />
      );
    }

    return (
      <EmptyState
        icon="list-outline"
        title="No lists yet"
        description="Create your first list to get started organizing your tasks"
        actionText="Create List"
        onAction={() => setIsCreateModalVisible(true)}
      />
    );
  }, [searchQuery]);

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading lists..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        title="Failed to Load Lists"
        message={error instanceof Error ? error.message : 'Something went wrong'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <VirtualizedList
        data={filteredData}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews
        getItemCount={getItemCount}
        getItem={getItem}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 100, // Extra space for FAB
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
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
      <CreateListModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
        onSuccess={handleCreateSuccess}
      />

      <EditListModal
        visible={isEditModalVisible}
        list={selectedList}
        onClose={() => {
          setIsEditModalVisible(false);
          setSelectedList(null);
        }}
        onSuccess={handleEditSuccess}
      />
    </View>
  );
};
