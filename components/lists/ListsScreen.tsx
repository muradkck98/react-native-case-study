import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View, FlatList, RefreshControl } from 'react-native';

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

export const ListsScreen: React.FC = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedList, setSelectedList] = useState<List | null>(null);

  const { getListWithTasksCount } = useTaskStore();

  // Fetch lists data
  const { data: lists, isLoading, error, refetch, isRefetching } = useAllLists();

  // Search lists
  const { data: searchResults, isLoading: isSearching } = useSearchLists(searchQuery);

  // Determine which data to show
  const displayLists = searchQuery ? searchResults : lists;
  const listsWithTaskCounts = displayLists
    ? getListWithTasksCount().filter((list) => displayLists.some((dl) => dl.id === list.id))
    : [];

  const handleListPress = (list: List) => {
    router.push({
      pathname: '/tasks',
      params: { listId: list.id, listName: list.name },
    });
  };

  const handleEditList = (list: List) => {
    setSelectedList(list);
    setIsEditModalVisible(true);
  };

  const handleCreateSuccess = () => {
    refetch();
  };

  const handleEditSuccess = () => {
    refetch();
  };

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

  const renderListItem = ({ item }: { item: List & { tasksCount: number } }) => (
    <ListItem
      list={item}
      onPress={() => handleListPress(item)}
      onEdit={() => handleEditList(item)}
    />
  );

  const renderEmptyState = () => {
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
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Search Bar */}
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

      {/* Lists */}
      <FlatList
        data={listsWithTaskCounts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderListItem}
        contentContainerStyle={{
          padding: 16,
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
        ListEmptyComponent={renderEmptyState}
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
