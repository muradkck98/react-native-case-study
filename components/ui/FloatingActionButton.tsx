import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

interface FloatingActionButtonProps extends TouchableOpacityProps {
  icon?: keyof typeof Ionicons.glyphMap;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'danger';
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  offset?: number;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  icon = 'add',
  size = 'md',
  variant = 'primary',
  position = 'bottom-right',
  offset = 16,
  className = '',
  ...touchableOpacityProps
}) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-12 h-12';
      case 'lg':
        return 'w-16 h-16';
      default:
        return 'w-14 h-14';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'secondary':
        return 'bg-gray-600';
      case 'danger':
        return 'bg-red-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getPositionClasses = () => {
    const offsetClass = `m-${offset === 16 ? '4' : offset === 24 ? '6' : '2'}`;

    switch (position) {
      case 'bottom-left':
        return `absolute bottom-0 left-0 ${offsetClass}`;
      case 'top-right':
        return `absolute top-0 right-0 ${offsetClass}`;
      case 'top-left':
        return `absolute top-0 left-0 ${offsetClass}`;
      default:
        return `absolute bottom-0 right-0 ${offsetClass}`;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 20;
      case 'lg':
        return 32;
      default:
        return 24;
    }
  };

  return (
    <TouchableOpacity
      className={`
        ${getSizeClasses()}
        ${getVariantClasses()}
        ${getPositionClasses()}
        items-center justify-center rounded-full shadow-lg
        ${className}
      `}
      activeOpacity={0.8}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel="Add new item"
      {...touchableOpacityProps}>
      <Ionicons name={icon} size={getIconSize()} color="#ffffff" />
    </TouchableOpacity>
  );
};
