import { Ionicons } from '@expo/vector-icons';
import React, { forwardRef } from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  TouchableOpacityProps,
  View,
} from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
}

export const Button = forwardRef<View, ButtonProps>(
  (
    {
      title,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      ...touchableOpacityProps
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const getVariantClasses = () => {
      if (isDisabled) {
        return 'bg-gray-300';
      }

      switch (variant) {
        case 'secondary':
          return 'bg-gray-600';
        case 'outline':
          return 'bg-transparent border border-blue-500';
        case 'ghost':
          return 'bg-transparent';
        case 'danger':
          return 'bg-red-500';
        default:
          return 'bg-blue-500';
      }
    };

    const getSizeClasses = () => {
      switch (size) {
        case 'sm':
          return 'px-3 py-2';
        case 'lg':
          return 'px-8 py-4';
        default:
          return 'px-6 py-3';
      }
    };

    const getTextClasses = () => {
      const baseClasses = 'font-medium text-center';

      if (isDisabled) {
        return `${baseClasses} text-gray-500`;
      }

      const sizeClasses = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base';

      switch (variant) {
        case 'outline':
          return `${baseClasses} text-blue-500 ${sizeClasses}`;
        case 'ghost':
          return `${baseClasses} text-blue-500 ${sizeClasses}`;
        default:
          return `${baseClasses} text-white ${sizeClasses}`;
      }
    };

    const getIconSize = () => {
      switch (size) {
        case 'sm':
          return 16;
        case 'lg':
          return 24;
        default:
          return 20;
      }
    };

    const getIconColor = () => {
      if (isDisabled) return '#6b7280';

      switch (variant) {
        case 'outline':
        case 'ghost':
          return '#3b82f6';
        default:
          return '#ffffff';
      }
    };

    return (
      <TouchableOpacity
        ref={ref}
        className={`
        flex-row items-center justify-center rounded-lg
        ${getVariantClasses()}
        ${getSizeClasses()}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
        disabled={isDisabled}
        activeOpacity={0.7}
        accessible={true}
        accessibilityRole="button"
        {...touchableOpacityProps}>
        {loading ? (
          <ActivityIndicator size="small" color={getIconColor()} testID="activity-indicator" />
        ) : (
          <>
            {leftIcon && (
              <Ionicons
                name={leftIcon}
                size={getIconSize()}
                color={getIconColor()}
                style={{ marginRight: 8 }}
              />
            )}

            <Text className={getTextClasses()}>{title}</Text>

            {rightIcon && (
              <Ionicons
                name={rightIcon}
                size={getIconSize()}
                color={getIconColor()}
                style={{ marginLeft: 8 }}
              />
            )}
          </>
        )}
      </TouchableOpacity>
    );
  }
);

Button.displayName = 'Button';
