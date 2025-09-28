import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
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
import { useUpdateTask } from '@/hooks';
import {
  UpdateTaskSchema,
  UpdateTaskInput,
  TASK_STATUS_OPTIONS,
  TASK_PRIORITY_OPTIONS,
} from '@/lib/validation';
import { Task } from '@/store/task-store';

interface EditTaskModalProps {
  visible: boolean;
  task: Task | null;
  onClose: () => void;
  onSuccess?: () => void;
  availableLists: { id: number; name: string }[];
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({
  visible,
  task,
  onClose,
  onSuccess,
  availableLists,
}) => {
  const updateTaskMutation = useUpdateTask();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid },
  } = useForm<UpdateTaskInput>({
    resolver: zodResolver(UpdateTaskSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    if (task && visible) {
      setValue('id', task.id);
      setValue('name', task.name);
      setValue('description', task.description || '');
      setValue('status', task.status);
      setValue('priority', task.priority);
      setValue('is_completed', task.is_completed);
      setValue('list_id', task.list_id);

      // Format due date for display
      if (task.due_date) {
        const date = new Date(task.due_date);
        const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD format
        setValue('due_date', formattedDate);
      } else {
        setValue('due_date', '');
      }
    }
  }, [task, visible, setValue]);

  const onSubmit = async (data: UpdateTaskInput) => {
    try {
      // Format due date if provided
      const formattedData = {
        ...data,
        due_date: data.due_date ? new Date(data.due_date).toISOString() : undefined,
      };

      await updateTaskMutation.mutateAsync(formattedData);
      reset();
      onClose();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!task) return null;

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
              <Text className="text-xl font-bold text-gray-900">Edit Task</Text>
              <TouchableOpacity onPress={handleClose} className="p-2" activeOpacity={0.7}>
                <Text className="font-medium text-blue-500">Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            className="flex-1 px-4 py-4"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}>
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

            {/* Completion Status */}
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium text-gray-700">Completion Status</Text>
              <Controller
                control={control}
                name="is_completed"
                render={({ field: { onChange, value } }) => (
                  <TouchableOpacity
                    onPress={() => onChange(!value)}
                    className="flex-row items-center rounded-lg border border-gray-300 p-3"
                    activeOpacity={0.7}>
                    <View
                      className={`mr-3 h-5 w-5 items-center justify-center rounded border-2 ${
                        value ? 'border-green-500 bg-green-500' : 'border-gray-300'
                      }`}>
                      {value && <Text className="text-xs text-white">✓</Text>}
                    </View>
                    <Text className="text-gray-900">
                      {value ? 'Task completed' : 'Mark as completed'}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </ScrollView>

          <View className="border-t border-gray-200 p-4 pb-8">
            <Button
              title="Save Changes"
              onPress={handleSubmit(onSubmit)}
              loading={updateTaskMutation.isPending}
              disabled={!isValid || updateTaskMutation.isPending}
              fullWidth
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};
