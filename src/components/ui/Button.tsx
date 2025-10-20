import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const getVariantStyles = () => {
    const baseStyles = 'rounded-lg flex-row items-center justify-center';

    switch (variant) {
      case 'primary':
        return `${baseStyles} bg-blue-600 ${disabled ? 'bg-gray-300' : 'active:bg-blue-700'}`;
      case 'secondary':
        return `${baseStyles} bg-gray-600 ${disabled ? 'bg-gray-300' : 'active:bg-gray-700'}`;
      case 'outline':
        return `${baseStyles} border-2 border-blue-600 bg-transparent ${disabled ? 'border-gray-300' : 'active:bg-blue-50'}`;
      case 'ghost':
        return `${baseStyles} bg-transparent ${disabled ? '' : 'active:bg-gray-100'}`;
      case 'danger':
        return `${baseStyles} bg-red-600 ${disabled ? 'bg-gray-300' : 'active:bg-red-700'}`;
      default:
        return baseStyles;
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 min-h-[36px]';
      case 'md':
        return 'px-4 py-3 min-h-[44px]';
      case 'lg':
        return 'px-6 py-4 min-h-[52px]';
      default:
        return 'px-4 py-3 min-h-[44px]';
    }
  };

  const getTextVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return `font-semibold ${disabled ? 'text-gray-500' : 'text-white'}`;
      case 'secondary':
        return `font-semibold ${disabled ? 'text-gray-500' : 'text-white'}`;
      case 'outline':
        return `font-semibold ${disabled ? 'text-gray-500' : 'text-blue-600'}`;
      case 'ghost':
        return `font-semibold ${disabled ? 'text-gray-500' : 'text-blue-600'}`;
      case 'danger':
        return `font-semibold ${disabled ? 'text-gray-500' : 'text-white'}`;
      default:
        return 'font-semibold text-white';
    }
  };

  const getTextSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'text-sm';
      case 'md':
        return 'text-base';
      case 'lg':
        return 'text-lg';
      default:
        return 'text-base';
    }
  };

  const isDisabled = disabled || loading;

  return (
    <AnimatedView
      from={{ scale: 1 }}
      animate={{ scale: isDisabled ? 1 : 1 }}
      transition={{ type: 'timing', duration: 100 }}
    >
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        className={`${getVariantStyles()} ${getSizeStyles()} ${
          fullWidth ? 'w-full' : ''
        }`}
        style={style}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={
              variant === 'outline' || variant === 'ghost'
                ? '#2563eb'
                : '#ffffff'
            }
          />
        ) : (
          <>
            {icon && (
              <AnimatedView
                from={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', duration: 200 }}
                className="mr-2"
              >
                {icon}
              </AnimatedView>
            )}
            <Text
              className={`${getTextVariantStyles()} ${getTextSizeStyles()}`}
              style={textStyle}
            >
              {title}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </AnimatedView>
  );
};

export default Button;
