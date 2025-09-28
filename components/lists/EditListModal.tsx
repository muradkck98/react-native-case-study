import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Modal, View, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';

import { Input, Button } from '@/components/ui';
import { useUpdateList } from '@/hooks';
import { UpdateListSchema, UpdateListInput } from '@/lib/validation';
import { List } from '@/store/task-store';

interface EditListModalProps {
  visible: boolean;
  list: List | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const EditListModal: React.FC<EditListModalProps> = ({
  visible,
  list,
  onClose,
  onSuccess,
}) => {
  const updateListMutation = useUpdateList();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid },
  } = useForm<UpdateListInput>({
    resolver: zodResolver(UpdateListSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    if (list && visible) {
      setValue('id', list.id);
      setValue('name', list.name);
    }
  }, [list, visible, setValue]);

  const onSubmit = async (data: UpdateListInput) => {
    try {
      await updateListMutation.mutateAsync(data);
      reset();
      onClose();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to update list:', error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!list) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="w-full px-6">
          <View className="mx-auto w-full max-w-sm rounded-lg bg-white p-6">
            <Text className="mb-6 text-center text-xl font-bold text-gray-900">Edit List</Text>

            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="List Name"
                  placeholder="Enter list name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name?.message}
                  autoFocus
                  leftIcon="list"
                />
              )}
            />

            <View className="mt-6 flex-row space-x-3">
              <Button
                title="Cancel"
                onPress={handleClose}
                variant="outline"
                className="flex-1"
                disabled={updateListMutation.isPending}
              />

              <Button
                title="Save"
                onPress={handleSubmit(onSubmit)}
                className="flex-1"
                loading={updateListMutation.isPending}
                disabled={!isValid || updateListMutation.isPending}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};
