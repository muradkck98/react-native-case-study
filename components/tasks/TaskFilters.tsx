import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';

import { Select } from '@/components/ui';
import { TASK_STATUS_OPTIONS, TASK_PRIORITY_OPTIONS } from '@/lib/validation';

interface TaskFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string | null;
  onStatusFilterChange: (status: string | null) => void;
  priorityFilter: string | null;
  onPriorityFilterChange: (priority: string | null) => void;
  onClearFilters: () => void;
  showCompletedOnly: boolean;
  onToggleCompletedOnly: () => void;
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  onClearFilters,
  showCompletedOnly,
  onToggleCompletedOnly,
}) => {
  const hasActiveFilters = statusFilter || priorityFilter || showCompletedOnly;

  const statusOptions = [
    { label: 'All Statuses', value: '' },
    ...TASK_STATUS_OPTIONS.map((option) => ({ label: option.label, value: option.value })),
  ];

  const priorityOptions = [
    { label: 'All Priorities', value: '' },
    ...TASK_PRIORITY_OPTIONS.map((option) => ({ label: option.label, value: option.value })),
  ];

  return (
    <View className="border-b border-gray-200 bg-white">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="px-4 py-3"
        contentContainerStyle={{ alignItems: 'center' }}>
        {/* Quick Filter Buttons */}
        <View className="mr-4 flex-row items-center space-x-3">
          <TouchableOpacity
            onPress={onToggleCompletedOnly}
            className={`flex-row items-center rounded-full border px-3 py-2 ${
              showCompletedOnly ? 'border-green-300 bg-green-100' : 'border-gray-300 bg-gray-100'
            }`}
            activeOpacity={0.7}>
            <Ionicons
              name={showCompletedOnly ? 'checkmark-circle' : 'checkmark-circle-outline'}
              size={16}
              color={showCompletedOnly ? '#22c55e' : '#6b7280'}
              style={{ marginRight: 4 }}
            />
            <Text
              className={`text-sm font-medium ${
                showCompletedOnly ? 'text-green-700' : 'text-gray-700'
              }`}>
              Completed
            </Text>
          </TouchableOpacity>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <TouchableOpacity
              onPress={onClearFilters}
              className="flex-row items-center rounded-full border border-red-300 bg-red-100 px-3 py-2"
              activeOpacity={0.7}>
              <Ionicons name="close-circle" size={16} color="#ef4444" style={{ marginRight: 4 }} />
              <Text className="text-sm font-medium text-red-700">Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filter */}
        <View className="mr-4" style={{ minWidth: 140 }}>
          <Select
            placeholder="Status"
            options={statusOptions}
            value={statusFilter || ''}
            onValueChange={(value) => onStatusFilterChange(value || null)}
            containerClassName="mb-0"
          />
        </View>

        {/* Priority Filter */}
        <View style={{ minWidth: 140 }}>
          <Select
            placeholder="Priority"
            options={priorityOptions}
            value={priorityFilter || ''}
            onValueChange={(value) => onPriorityFilterChange(value || null)}
            containerClassName="mb-0"
          />
        </View>
      </ScrollView>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <View className="px-4 pb-3">
          <Text className="text-xs text-gray-600">
            Active filters:{' '}
            {[
              statusFilter &&
                `Status: ${statusOptions.find((opt) => opt.value === statusFilter)?.label}`,
              priorityFilter &&
                `Priority: ${priorityOptions.find((opt) => opt.value === priorityFilter)?.label}`,
              showCompletedOnly && 'Completed tasks only',
            ]
              .filter(Boolean)
              .join(', ')}
          </Text>
        </View>
      )}
    </View>
  );
};
