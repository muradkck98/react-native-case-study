import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryText?: string;
  showIcon?: boolean;
  variant?: 'default' | 'inline' | 'card';
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = 'Error',
  message,
  onRetry,
  retryText = 'Try Again',
  showIcon = true,
  variant = 'default',
}) => {
  const getContainerClasses = () => {
    switch (variant) {
      case 'inline':
        return 'flex-row items-center p-2 bg-red-50 rounded-lg border border-red-200';
      case 'card':
        return 'p-6 bg-white rounded-xl shadow-sm border border-red-200 m-4';
      default:
        return 'flex-1 justify-center items-center p-6 bg-white';
    }
  };

  const getTextClasses = () => {
    switch (variant) {
      case 'inline':
        return 'text-sm text-red-700 flex-1 ml-2';
      default:
        return 'text-center text-gray-600 mb-4';
    }
  };

  return (
    <View className={getContainerClasses()}>
      {showIcon && variant !== 'inline' && (
        <View className="mb-4">
          <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        </View>
      )}

      {showIcon && variant === 'inline' && (
        <Ionicons name="alert-circle" size={20} color="#ef4444" />
      )}

      <View className={variant === 'inline' ? 'ml-2 flex-1' : ''}>
        {variant !== 'inline' && (
          <Text className="mb-2 text-center text-lg font-semibold text-gray-900">{title}</Text>
        )}

        <Text className={getTextClasses()}>{message}</Text>

        {onRetry && variant !== 'inline' && (
          <TouchableOpacity
            onPress={onRetry}
            className="rounded-lg bg-blue-500 px-6 py-3"
            activeOpacity={0.7}>
            <Text className="text-center font-medium text-white">{retryText}</Text>
          </TouchableOpacity>
        )}
      </View>

      {onRetry && variant === 'inline' && (
        <TouchableOpacity
          onPress={onRetry}
          className="ml-2 rounded bg-red-100 px-3 py-1"
          activeOpacity={0.7}>
          <Text className="text-sm font-medium text-red-700">{retryText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
