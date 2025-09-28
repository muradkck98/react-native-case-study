import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  variant?: 'default' | 'compact';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'file-tray-outline',
  title,
  description,
  actionText,
  onAction,
  variant = 'default',
}) => {
  const isCompact = variant === 'compact';

  return (
    <View className={`items-center justify-center ${isCompact ? 'py-8' : 'flex-1 px-6'}`}>
      <View className={`items-center ${isCompact ? 'mb-4' : 'mb-8'}`}>
        <Ionicons
          name={icon}
          size={isCompact ? 32 : 48}
          color="#9ca3af"
          style={{ marginBottom: isCompact ? 8 : 16 }}
        />

        <Text
          className={`mb-2 text-center font-semibold text-gray-900 ${isCompact ? 'text-base' : 'text-lg'}`}>
          {title}
        </Text>

        {description && (
          <Text
            className={`text-center text-gray-600 ${isCompact ? 'text-sm' : 'text-base'} leading-relaxed`}>
            {description}
          </Text>
        )}
      </View>

      {actionText && onAction && (
        <TouchableOpacity
          onPress={onAction}
          className={`rounded-lg bg-blue-500 px-6 py-3 ${isCompact ? 'mt-2' : 'mt-4'}`}
          activeOpacity={0.7}>
          <Text className="text-center font-medium text-white">{actionText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
