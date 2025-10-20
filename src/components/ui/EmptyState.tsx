import React from 'react';
import { Text, TouchableOpacity, ViewStyle } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    title: string;
    onPress: () => void;
  };
  style?: ViewStyle;
  variant?: 'default' | 'minimal' | 'error' | 'success';
  size?: 'sm' | 'md' | 'lg';
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  style,
  variant = 'default',
  size = 'md',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'default':
        return 'text-gray-500';
      case 'minimal':
        return 'text-gray-400';
      case 'error':
        return 'text-red-500';
      case 'success':
        return 'text-green-500';
      default:
        return 'text-gray-500';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          container: 'p-4',
          title: 'text-lg',
          description: 'text-sm',
          icon: 'w-12 h-12',
        };
      case 'md':
        return {
          container: 'p-6',
          title: 'text-xl',
          description: 'text-base',
          icon: 'w-16 h-16',
        };
      case 'lg':
        return {
          container: 'p-8',
          title: 'text-2xl',
          description: 'text-lg',
          icon: 'w-20 h-20',
        };
      default:
        return {
          container: 'p-6',
          title: 'text-xl',
          description: 'text-base',
          icon: 'w-16 h-16',
        };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <AnimatedView
      from={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 400 }}
      className={`${sizeStyles.container} items-center justify-center`}
      style={style}
    >
      {icon && (
        <AnimatedView
          from={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'timing', duration: 300, delay: 100 }}
          className={`${sizeStyles.icon} items-center justify-center mb-4`}
        >
          {icon}
        </AnimatedView>
      )}

      <AnimatedView
        from={{ opacity: 0, translateY: 10 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 300, delay: 200 }}
        className="items-center"
      >
        <Text
          className={`${sizeStyles.title} font-semibold text-center mb-2 ${getVariantStyles()}`}
        >
          {title}
        </Text>

        {description && (
          <AnimatedView
            from={{ opacity: 0, translateY: 5 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 300, delay: 300 }}
          >
            <Text
              className={`${sizeStyles.description} text-center text-gray-400 leading-relaxed`}
            >
              {description}
            </Text>
          </AnimatedView>
        )}
      </AnimatedView>

      {action && (
        <AnimatedView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 300, delay: 400 }}
          className="mt-6"
        >
          <TouchableOpacity
            onPress={action.onPress}
            className="bg-blue-600 px-6 py-3 rounded-lg active:bg-blue-700"
            activeOpacity={0.8}
          >
            <Text className="text-white font-semibold text-base">
              {action.title}
            </Text>
          </TouchableOpacity>
        </AnimatedView>
      )}
    </AnimatedView>
  );
};

export default EmptyState;
