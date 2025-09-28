import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';

import { Card } from '@/components/ui';
import { useDeleteList } from '@/hooks';
import { List } from '@/store/task-store';

interface ListItemProps {
  list: List & { tasksCount?: number };
  onPress?: () => void;
  onEdit?: () => void;
  showActions?: boolean;
}

export const ListItem: React.FC<ListItemProps> = ({
  list,
  onPress,
  onEdit,
  showActions = true,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteListMutation = useDeleteList();

  const handleDelete = () => {
    Alert.alert(
      'Delete List',
      `Are you sure you want to delete "${list.name}"? This will also delete all tasks in this list.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await deleteListMutation.mutateAsync(list.id);
            } catch (error) {
              console.error('Failed to delete list:', error);
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card className="mb-3">
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        disabled={isDeleting}
        className={`${isDeleting ? 'opacity-50' : ''}`}>
        <View className="flex-row items-center justify-between">
          <View className="mr-3 flex-1">
            <Text className="mb-1 text-lg font-semibold text-gray-900">{list.name}</Text>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons
                  name="list-outline"
                  size={14}
                  color="#6b7280"
                  style={{ marginRight: 4 }}
                />
                <Text className="text-sm text-gray-600">{list.tasksCount || 0} tasks</Text>
              </View>

              <Text className="text-xs text-gray-500">Created {formatDate(list.created_at)}</Text>
            </View>
          </View>

          {showActions && (
            <View className="flex-row items-center space-x-2">
              <TouchableOpacity
                onPress={onEdit}
                className="p-2"
                activeOpacity={0.7}
                disabled={isDeleting}>
                <Ionicons name="pencil" size={18} color="#3b82f6" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDelete}
                className="p-2"
                activeOpacity={0.7}
                disabled={isDeleting || deleteListMutation.isPending}>
                <Ionicons
                  name="trash"
                  size={18}
                  color={isDeleting || deleteListMutation.isPending ? '#9ca3af' : '#ef4444'}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Card>
  );
};
