import React from 'react';
import { TouchableOpacity, ViewStyle } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';

export interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  margin?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  style?: ViewStyle;
  disabled?: boolean;
  pressable?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  onPress,
  variant = 'default',
  padding = 'md',
  margin = 'none',
  rounded = 'lg',
  shadow = 'sm',
  style,
  disabled = false,
  pressable = false,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'default':
        return 'bg-white border border-gray-200';
      case 'elevated':
        return 'bg-white border-0';
      case 'outlined':
        return 'bg-transparent border-2 border-gray-300';
      case 'filled':
        return 'bg-gray-50 border border-gray-200';
      default:
        return 'bg-white border border-gray-200';
    }
  };

  const getPaddingStyles = () => {
    switch (padding) {
      case 'none':
        return 'p-0';
      case 'sm':
        return 'p-3';
      case 'md':
        return 'p-4';
      case 'lg':
        return 'p-6';
      default:
        return 'p-4';
    }
  };

  const getMarginStyles = () => {
    switch (margin) {
      case 'none':
        return 'm-0';
      case 'sm':
        return 'm-2';
      case 'md':
        return 'm-4';
      case 'lg':
        return 'm-6';
      default:
        return 'm-0';
    }
  };

  const getRoundedStyles = () => {
    switch (rounded) {
      case 'none':
        return 'rounded-none';
      case 'sm':
        return 'rounded-sm';
      case 'md':
        return 'rounded-md';
      case 'lg':
        return 'rounded-lg';
      case 'xl':
        return 'rounded-xl';
      case 'full':
        return 'rounded-full';
      default:
        return 'rounded-lg';
    }
  };

  const getShadowStyles = () => {
    if (variant === 'elevated') {
      switch (shadow) {
        case 'sm':
          return 'shadow-sm';
        case 'md':
          return 'shadow-md';
        case 'lg':
          return 'shadow-lg';
        case 'xl':
          return 'shadow-xl';
        default:
          return 'shadow-sm';
      }
    }
    return '';
  };

  const getDisabledStyles = () => {
    return disabled ? 'opacity-50' : '';
  };

  const getPressableStyles = () => {
    return pressable || onPress ? 'active:scale-95' : '';
  };

  const baseStyles = `${getVariantStyles()} ${getPaddingStyles()} ${getMarginStyles()} ${getRoundedStyles()} ${getShadowStyles()} ${getDisabledStyles()} ${getPressableStyles()}`;

  if (onPress) {
    return (
      <AnimatedView
        from={{ scale: 1, opacity: 1 }}
        animate={{
          scale: disabled ? 1 : 1,
          opacity: disabled ? 0.5 : 1,
        }}
        transition={{ type: 'timing', duration: 150 }}
      >
        <TouchableOpacity
          onPress={onPress}
          disabled={disabled}
          className={baseStyles}
          style={style}
          activeOpacity={0.95}
        >
          {children}
        </TouchableOpacity>
      </AnimatedView>
    );
  }

  return (
    <AnimatedView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 300 }}
      className={baseStyles}
      style={style}
    >
      {children}
    </AnimatedView>
  );
};

export default Card;
