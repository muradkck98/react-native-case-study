import React from 'react';
import { ActivityIndicator, View, Text } from 'react-native';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  text?: string;
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = '#3b82f6',
  text,
  fullScreen = false,
}) => {
  const containerClasses = fullScreen
    ? 'flex-1 justify-center items-center bg-white'
    : 'p-4 justify-center items-center';

  return (
    <View className={containerClasses}>
      <ActivityIndicator size={size} color={color} />
      {text && <Text className="mt-2 text-center text-sm text-gray-600">{text}</Text>}
    </View>
  );
};
