import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';

import { Card } from '@/components/ui';
import { useDeleteTask, useToggleTaskCompletion } from '@/hooks';
import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from '@/lib/validation';
import { Task } from '@/store/task-store';

interface TaskItemProps {
  task: Task;
  onPress?: () => void;
  onEdit?: () => void;
  showActions?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onPress,
  onEdit,
  showActions = true,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteTaskMutation = useDeleteTask();
  const toggleCompletionMutation = useToggleTaskCompletion();

  const handleDelete = () => {
    Alert.alert('Delete Task', `Are you sure you want to delete "${task.name}"?`, [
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
            await deleteTaskMutation.mutateAsync(task.id);
          } catch (error) {
            console.error('Failed to delete task:', error);
          } finally {
            setIsDeleting(false);
          }
        },
      },
    ]);
  };

  const handleToggleCompletion = async () => {
    try {
      await toggleCompletionMutation.mutateAsync({
        id: task.id,
        isCompleted: !task.is_completed,
      });
    } catch (error) {
      console.error('Failed to toggle task completion:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return '#ef4444'; // red
      case 'high':
        return '#f97316'; // orange
      case 'medium':
        return '#eab308'; // yellow
      case 'low':
        return '#22c55e'; // green
      default:
        return '#6b7280'; // gray
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#22c55e'; // green
      case 'in_progress':
        return '#3b82f6'; // blue
      case 'cancelled':
        return '#ef4444'; // red
      default:
        return '#6b7280'; // gray
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getPriorityLabel = (priority: string) => {
    return TASK_PRIORITY_OPTIONS.find((option) => option.value === priority)?.label || priority;
  };

  const getStatusLabel = (status: string) => {
    return TASK_STATUS_OPTIONS.find((option) => option.value === status)?.label || status;
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !task.is_completed;

  return (
    <Card className={`mb-3 ${task.is_completed ? 'opacity-75' : ''}`}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        disabled={isDeleting}
        className={`${isDeleting ? 'opacity-50' : ''}`}>
        <View className="flex-row items-start justify-between">
          {/* Completion Checkbox */}
          <TouchableOpacity
            onPress={handleToggleCompletion}
            className="mr-3 mt-1"
            activeOpacity={0.7}
            disabled={toggleCompletionMutation.isPending}>
            <Ionicons
              name={task.is_completed ? 'checkbox' : 'square-outline'}
              size={24}
              color={task.is_completed ? '#22c55e' : '#6b7280'}
            />
          </TouchableOpacity>

          {/* Task Content */}
          <View className="mr-3 flex-1">
            <Text
              className={`mb-1 text-lg font-semibold ${
                task.is_completed ? 'text-gray-500 line-through' : 'text-gray-900'
              }`}>
              {task.name}
            </Text>

            {task.description && (
              <Text
                className={`mb-3 text-sm ${task.is_completed ? 'text-gray-400' : 'text-gray-600'}`}
                numberOfLines={2}>
                {task.description}
              </Text>
            )}

            {/* Task Meta Information */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center space-x-4">
                {/* Priority */}
                <View className="flex-row items-center">
                  <View
                    className="mr-1 h-3 w-3 rounded-full"
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  />
                  <Text className="text-xs text-gray-600">{getPriorityLabel(task.priority)}</Text>
                </View>

                {/* Status */}
                <View className="flex-row items-center">
                  <Ionicons
                    name="radio-button-on"
                    size={12}
                    color={getStatusColor(task.status)}
                    style={{ marginRight: 2 }}
                  />
                  <Text className="text-xs text-gray-600">{getStatusLabel(task.status)}</Text>
                </View>
              </View>

              {/* Due Date */}
              {task.due_date && (
                <Text
                  className={`text-xs ${isOverdue ? 'font-medium text-red-600' : 'text-gray-500'}`}>
                  {isOverdue && '⚠️ '}Due {formatDate(task.due_date)}
                </Text>
              )}
            </View>
          </View>

          {/* Actions */}
          {showActions && (
            <View className="flex-row items-center space-x-1">
              <TouchableOpacity
                onPress={onEdit}
                className="p-2"
                activeOpacity={0.7}
                disabled={isDeleting}>
                <Ionicons name="pencil" size={16} color="#3b82f6" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDelete}
                className="p-2"
                activeOpacity={0.7}
                disabled={isDeleting || deleteTaskMutation.isPending}>
                <Ionicons
                  name="trash"
                  size={16}
                  color={isDeleting || deleteTaskMutation.isPending ? '#9ca3af' : '#ef4444'}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Card>
  );
};
