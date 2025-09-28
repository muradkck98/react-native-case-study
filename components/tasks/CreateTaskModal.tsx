import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { Input, Button, Select } from '@/components/ui';
import { useCreateTask } from '@/hooks';
import {
  CreateTaskSchema,
  CreateTaskInput,
  TASK_STATUS_OPTIONS,
  TASK_PRIORITY_OPTIONS,
} from '@/lib/validation';

interface CreateTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultListId?: number;
  availableLists: { id: number; name: string }[];
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  visible,
  onClose,
  onSuccess,
  defaultListId,
  availableLists,
}) => {
  const createTaskMutation = useCreateTask();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(CreateTaskSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      is_completed: false,
      due_date: '',
      list_id: defaultListId || (availableLists[0]?.id ?? 1),
    },
  });

  const onSubmit = async (data: CreateTaskInput) => {
    try {
      // Format due date if provided
      const formattedData = {
        ...data,
        due_date: data.due_date ? new Date(data.due_date).toISOString() : undefined,
      };

      await createTaskMutation.mutateAsync(formattedData);
      reset();
      onClose();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const listOptions = availableLists.map((list) => ({
    label: list.name,
    value: list.id.toString(),
  }));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View className="flex-1 justify-end bg-black/50">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="h-[95%] rounded-t-xl bg-white">
          <View className="border-b border-gray-200 p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-bold text-gray-900">Create New Task</Text>
              <TouchableOpacity onPress={handleClose} className="p-2" activeOpacity={0.7}>
                <Text className="font-medium text-blue-500">Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            className="flex-1 px-4 py-4"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 50 }}>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Task Name *"
                  placeholder="What needs to be done?"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name?.message}
                  autoFocus
                  leftIcon="checkbox-outline"
                />
              )}
            />

            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Description"
                  placeholder="Add more details..."
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                  multiline
                  numberOfLines={3}
                  leftIcon="document-text-outline"
                />
              )}
            />

            <Controller
              control={control}
              name="list_id"
              render={({ field: { onChange, value } }) => (
                <Select
                  label="List *"
                  options={listOptions}
                  value={value?.toString()}
                  onValueChange={(val) => onChange(parseInt(val))}
                  error={errors.list_id?.message}
                />
              )}
            />

            <View className="flex-row space-x-3">
              <View className="flex-1">
                <Controller
                  control={control}
                  name="priority"
                  render={({ field: { onChange, value } }) => (
                    <Select
                      label="Priority"
                      options={TASK_PRIORITY_OPTIONS.map((option) => ({
                        label: option.label,
                        value: option.value,
                      }))}
                      value={value}
                      onValueChange={onChange}
                      error={errors.priority?.message}
                    />
                  )}
                />
              </View>

              <View className="flex-1">
                <Controller
                  control={control}
                  name="status"
                  render={({ field: { onChange, value } }) => (
                    <Select
                      label="Status"
                      options={TASK_STATUS_OPTIONS.map((option) => ({
                        label: option.label,
                        value: option.value,
                      }))}
                      value={value}
                      onValueChange={onChange}
                      error={errors.status?.message}
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="due_date"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Due Date"
                  placeholder="YYYY-MM-DD"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.due_date?.message}
                  leftIcon="calendar-outline"
                />
              )}
            />
          </ScrollView>

          <View className="border-t border-gray-200 p-4 pb-8">
            <Button
              title="Create Task"
              onPress={handleSubmit(onSubmit)}
              loading={createTaskMutation.isPending}
              disabled={!isValid || createTaskMutation.isPending}
              fullWidth
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};
