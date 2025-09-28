import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList } from 'react-native';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  error?: string;
  containerClassName?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  placeholder = 'Select an option',
  options,
  value,
  onValueChange,
  error,
  containerClassName = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasError = !!error;

  const selectedOption = options.find((option) => option.value === value);

  const handleSelect = (selectedValue: string) => {
    onValueChange(selectedValue);
    setIsOpen(false);
  };

  return (
    <View className={`mb-4 ${containerClassName}`}>
      {label && <Text className="mb-2 text-sm font-medium text-gray-700">{label}</Text>}

      <TouchableOpacity
        onPress={() => setIsOpen(true)}
        className={`
          flex-row items-center justify-between rounded-lg border px-3 py-3
          ${hasError ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'}
        `}
        activeOpacity={0.7}>
        <Text
          className={`
            text-base
            ${selectedOption ? 'text-gray-900' : 'text-gray-500'}
          `}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>

        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={hasError ? '#ef4444' : '#6b7280'}
        />
      </TouchableOpacity>

      {hasError && <Text className="mt-1 text-sm text-red-600">{error}</Text>}

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}>
        <TouchableOpacity
          className="flex-1 items-center justify-center bg-black/50"
          activeOpacity={1}
          onPress={() => setIsOpen(false)}>
          <View className="mx-8 max-h-64 w-full max-w-sm rounded-lg bg-white">
            <View className="border-b border-gray-200 p-4">
              <Text className="text-lg font-semibold text-gray-900">
                {label || 'Select Option'}
              </Text>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleSelect(item.value)}
                  className={`
                    border-b border-gray-100 p-4
                    ${item.value === value ? 'bg-blue-50' : 'bg-white'}
                  `}
                  activeOpacity={0.7}>
                  <Text
                    className={`
                      text-base
                      ${item.value === value ? 'font-medium text-blue-600' : 'text-gray-900'}
                    `}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity
              onPress={() => setIsOpen(false)}
              className="border-t border-gray-200 p-4"
              activeOpacity={0.7}>
              <Text className="text-center text-gray-600">Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};
