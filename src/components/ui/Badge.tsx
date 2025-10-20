import React from 'react';
import { Text, TouchableOpacity, ViewStyle } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';

export interface BadgeProps {
  children: React.ReactNode;
  variant?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'error'
    | 'info';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'pill' | 'square';
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
  icon?: React.ReactNode;
  closable?: boolean;
  onClose?: () => void;
}

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  shape = 'rounded',
  onPress,
  style,
  disabled = false,
  icon,
  closable = false,
  onClose,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'default':
        return 'bg-gray-100 text-gray-800';
      case 'primary':
        return 'bg-blue-100 text-blue-800';
      case 'secondary':
        return 'bg-gray-100 text-gray-800';
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'info':
        return 'bg-cyan-100 text-cyan-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1';
      case 'md':
        return 'px-3 py-1.5';
      case 'lg':
        return 'px-4 py-2';
      default:
        return 'px-3 py-1.5';
    }
  };

  const getTextSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'text-xs';
      case 'md':
        return 'text-sm';
      case 'lg':
        return 'text-base';
      default:
        return 'text-sm';
    }
  };

  const getShapeStyles = () => {
    switch (shape) {
      case 'rounded':
        return 'rounded-md';
      case 'pill':
        return 'rounded-full';
      case 'square':
        return 'rounded-none';
      default:
        return 'rounded-md';
    }
  };

  const getDisabledStyles = () => {
    return disabled ? 'opacity-50' : '';
  };

  const getPressableStyles = () => {
    return onPress ? 'active:scale-95' : '';
  };

  const baseStyles = `${getVariantStyles()} ${getSizeStyles()} ${getShapeStyles()} ${getDisabledStyles()} ${getPressableStyles()} flex-row items-center`;

  const badgeContent = (
    <AnimatedView
      from={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'timing', duration: 200 }}
      className={baseStyles}
      style={style}
    >
      {icon && (
        <AnimatedView
          from={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 200, delay: 100 }}
          className="mr-1"
        >
          {icon}
        </AnimatedView>
      )}

      <Text className={`${getTextSizeStyles()} font-medium`}>{children}</Text>

      {closable && onClose && (
        <TouchableOpacity
          onPress={onClose}
          className="ml-2 p-0.5"
          activeOpacity={0.7}
        >
          <AnimatedView
            from={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'timing', duration: 200, delay: 200 }}
          >
            <Text className={`${getTextSizeStyles()} font-bold`}>×</Text>
          </AnimatedView>
        </TouchableOpacity>
      )}
    </AnimatedView>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        {badgeContent}
      </TouchableOpacity>
    );
  }

  return badgeContent;
};

export default Badge;
