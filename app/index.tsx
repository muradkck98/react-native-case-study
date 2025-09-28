import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';

import { Card, LoadingSpinner, ErrorMessage } from '@/components/ui';
import { Button } from '@/components/Button';
import { useAllLists, useAllTasks, useUpcomingTasks, useCompletedTasks } from '@/hooks';
import { restoreQueryClient } from '@/lib/query-client';

export default function Home() {
  const router = useRouter();

  const { data: lists, isLoading: isLoadingLists, error: listsError } = useAllLists();
  const { data: tasks, isLoading: isLoadingTasks } = useAllTasks();
  const { data: upcomingTasks, isLoading: isLoadingUpcoming } = useUpcomingTasks();
  const { data: completedTasks, isLoading: isLoadingCompleted } = useCompletedTasks();

  useEffect(() => {
    restoreQueryClient();
  }, []);

  const isLoading = isLoadingLists || isLoadingTasks || isLoadingUpcoming || isLoadingCompleted;

  if (listsError) {
    return (
      <View className="flex-1 bg-gray-50">
        <Stack.Screen options={{ title: 'Task Manager' }} />
        <ErrorMessage
          title="Failed to Load Data"
          message={listsError instanceof Error ? listsError.message : 'Something went wrong'}
        />
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50">
        <Stack.Screen options={{ title: 'Task Manager' }} />
        <LoadingSpinner fullScreen text="Loading your data..." />
      </View>
    );
  }

  const totalTasks = tasks?.length || 0;
  const totalLists = lists?.length || 0;
  const upcomingCount = upcomingTasks?.length || 0;
  const completedCount = completedTasks?.length || 0;
  const pendingCount = totalTasks - completedCount;

  const completionRate = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <View className="flex-1 bg-gray-50">
      <Stack.Screen options={{ title: 'Task Manager' }} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-white px-6 pb-4 pt-6">
          <Text className="mb-2 text-2xl font-bold text-gray-900">Welcome back! 👋</Text>
          <Text className="text-gray-600">Here's an overview of your tasks and progress</Text>
        </View>

        {/* Quick Stats */}
        <View className="px-6 py-4">
          <Text className="mb-3 text-lg font-semibold text-gray-900">Quick Overview</Text>

          <View className="flex-row flex-wrap gap-3">
            <Card className="min-w-[150px] flex-1" variant="elevated">
              <View className="items-center">
                <View className="mb-2 h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                  <Ionicons name="list" size={24} color="#3b82f6" />
                </View>
                <Text className="text-2xl font-bold text-gray-900">{totalLists}</Text>
                <Text className="text-sm text-gray-600">Lists</Text>
              </View>
            </Card>

            <Card className="min-w-[150px] flex-1" variant="elevated">
              <View className="items-center">
                <View className="mb-2 h-12 w-12 items-center justify-center rounded-full bg-orange-100">
                  <Ionicons name="checkbox" size={24} color="#f97316" />
                </View>
                <Text className="text-2xl font-bold text-gray-900">{totalTasks}</Text>
                <Text className="text-sm text-gray-600">Total Tasks</Text>
              </View>
            </Card>

            <Card className="min-w-[150px] flex-1" variant="elevated">
              <View className="items-center">
                <View className="mb-2 h-12 w-12 items-center justify-center rounded-full bg-green-100">
                  <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
                </View>
                <Text className="text-2xl font-bold text-gray-900">{completedCount}</Text>
                <Text className="text-sm text-gray-600">Completed</Text>
              </View>
            </Card>

            <Card className="min-w-[150px] flex-1" variant="elevated">
              <View className="items-center">
                <View className="mb-2 h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
                  <Ionicons name="time" size={24} color="#eab308" />
                </View>
                <Text className="text-2xl font-bold text-gray-900">{pendingCount}</Text>
                <Text className="text-sm text-gray-600">Pending</Text>
              </View>
            </Card>
          </View>

          {/* Progress Bar */}
          {totalTasks > 0 && (
            <Card className="mt-4" variant="elevated">
              <View className="mb-2 flex-row items-center justify-between">
                <Text className="font-semibold text-gray-900">Overall Progress</Text>
                <Text className="text-sm text-gray-600">{completionRate}%</Text>
              </View>

              <View className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
                <View
                  className="h-full rounded-full bg-green-500"
                  style={{ width: `${completionRate}%` }}
                />
              </View>

              <Text className="mt-2 text-xs text-gray-500">
                {completedCount} of {totalTasks} tasks completed
              </Text>
            </Card>
          )}
        </View>

        {/* Quick Actions */}
        <View className="px-6 py-4">
          <Text className="mb-3 text-lg font-semibold text-gray-900">Quick Actions</Text>

          <View className="space-y-3">
            <Button
              title="View All Lists"
              leftIcon="list"
              onPress={() => router.push('/lists')}
              variant="primary"
              fullWidth
            />

            <Button
              title="View All Tasks"
              leftIcon="checkbox-outline"
              onPress={() => router.push('/tasks')}
              variant="outline"
              fullWidth
            />

            {upcomingCount > 0 && (
              <Button
                title={`Upcoming Tasks (${upcomingCount})`}
                leftIcon="time-outline"
                onPress={() => router.push('/tasks?filter=upcoming')}
                variant="ghost"
                fullWidth
              />
            )}
          </View>
        </View>

        {/* Recent Activity Summary */}
        {(upcomingTasks?.length || 0) > 0 && (
          <View className="px-6 py-4">
            <Text className="mb-3 text-lg font-semibold text-gray-900">Upcoming Tasks</Text>

            <Card variant="outlined">
              {upcomingTasks?.slice(0, 3).map((task, index) => (
                <View
                  key={task.id}
                  className={`flex-row items-center py-3 ${
                    index < 2 ? 'border-b border-gray-100' : ''
                  }`}>
                  <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-orange-100">
                    <Ionicons name="time" size={16} color="#f97316" />
                  </View>

                  <View className="flex-1">
                    <Text className="font-medium text-gray-900" numberOfLines={1}>
                      {task.name}
                    </Text>
                    <Text className="text-xs text-gray-600">
                      Due {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'Soon'}
                    </Text>
                  </View>

                  <View
                    className={`h-3 w-3 rounded-full ${
                      task.priority === 'urgent'
                        ? 'bg-red-500'
                        : task.priority === 'high'
                          ? 'bg-orange-500'
                          : task.priority === 'medium'
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                    }`}
                  />
                </View>
              ))}

              {(upcomingTasks?.length || 0) > 3 && (
                <TouchableOpacity
                  onPress={() => router.push('/tasks?filter=upcoming')}
                  className="pt-3"
                  activeOpacity={0.7}>
                  <Text className="text-center font-medium text-blue-600">
                    View all {upcomingTasks?.length} upcoming tasks
                  </Text>
                </TouchableOpacity>
              )}
            </Card>
          </View>
        )}

        {/* Empty State */}
        {totalTasks === 0 && (
          <View className="items-center px-6 py-8">
            <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-blue-100">
              <Ionicons name="add-circle" size={40} color="#3b82f6" />
            </View>

            <Text className="mb-2 text-center text-xl font-semibold text-gray-900">
              Ready to get organized?
            </Text>

            <Text className="mb-6 text-center leading-relaxed text-gray-600">
              Create your first list and start adding tasks to boost your productivity
            </Text>

            <Button
              title="Create Your First List"
              leftIcon="add"
              onPress={() => router.push('/lists')}
              size="lg"
            />
          </View>
        )}

        {/* Bottom Padding */}
        <View className="h-6" />
      </ScrollView>
    </View>
  );
}
