import { Ionicons } from '@expo/vector-icons';
import React, { forwardRef } from 'react';
import { TextInput, View, Text, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  containerClassName?: string;
  inputClassName?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      leftIcon,
      rightIcon,
      onRightIconPress,
      containerClassName = '',
      inputClassName = '',
      ...textInputProps
    },
    ref
  ) => {
    const hasError = !!error;

    return (
      <View className={`mb-4 ${containerClassName}`}>
        {label && <Text className="mb-2 text-sm font-medium text-gray-700">{label}</Text>}

        <View
          className={`
            flex-row items-center rounded-lg border px-3 py-3
            ${hasError ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'}
            ${inputClassName}
          `}>
          {leftIcon && (
            <Ionicons
              name={leftIcon}
              size={20}
              color={hasError ? '#ef4444' : '#6b7280'}
              style={{ marginRight: 8 }}
            />
          )}

          <TextInput
            ref={ref}
            className={`
              flex-1 text-base text-gray-900
              ${leftIcon ? 'ml-2' : ''}
              ${rightIcon ? 'mr-2' : ''}
            `}
            placeholderTextColor="#9ca3af"
            {...textInputProps}
          />

          {rightIcon && (
            <Ionicons
              name={rightIcon}
              size={20}
              color={hasError ? '#ef4444' : '#6b7280'}
              onPress={onRightIconPress}
              style={{ marginLeft: 8 }}
            />
          )}
        </View>

        {hasError && <Text className="mt-1 text-sm text-red-600">{error}</Text>}
      </View>
    );
  }
);
