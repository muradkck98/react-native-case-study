import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Modal, View, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';

import { Input, Button } from '@/components/ui';
import { useCreateList } from '@/hooks';
import { CreateListSchema, CreateListInput } from '@/lib/validation';

interface CreateListModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateListModal: React.FC<CreateListModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const createListMutation = useCreateList();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateListInput>({
    resolver: zodResolver(CreateListSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
    },
  });

  const onSubmit = async (data: CreateListInput) => {
    try {
      await createListMutation.mutateAsync(data);
      reset();
      onClose();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to create list:', error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="w-full px-6">
          <View className="mx-auto w-full max-w-sm rounded-lg bg-white p-6">
            <Text className="mb-6 text-center text-xl font-bold text-gray-900">
              Create New List
            </Text>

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
                disabled={createListMutation.isPending}
              />

              <Button
                title="Create"
                onPress={handleSubmit(onSubmit)}
                className="flex-1"
                loading={createListMutation.isPending}
                disabled={!isValid || createListMutation.isPending}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};
