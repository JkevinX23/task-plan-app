import React from 'react';
import { View, ActivityIndicator, Text, ViewStyle } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';

export interface SpinnerProps {
  size?: 'small' | 'large' | 'lg' | 'sm' | number;
  color?: string;
  text?: string;
  overlay?: boolean;
  style?: ViewStyle;
  textStyle?: ViewStyle;
  variant?: 'default' | 'minimal' | 'pulse';
}

const Spinner: React.FC<SpinnerProps> = ({
  size = 'large',
  color = '#3b82f6',
  text,
  overlay = false,
  style,
  textStyle,
  variant = 'default',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'default':
        return 'bg-white rounded-lg p-4 shadow-lg';
      case 'minimal':
        return 'bg-transparent';
      case 'pulse':
        return 'bg-white rounded-lg p-4 shadow-lg';
      default:
        return 'bg-white rounded-lg p-4 shadow-lg';
    }
  };

  const getOverlayStyles = () => {
    if (overlay) {
      return 'absolute inset-0 bg-black bg-opacity-50 items-center justify-center z-50';
    }
    return 'items-center justify-center';
  };

  const getSizeValue = () => {
    if (typeof size === 'number') {
      return size;
    }
    if (size === 'small' || size === 'sm') {
      return 20;
    }
    if (size === 'large' || size === 'lg') {
      return 40;
    }
    return 40;
  };

  const spinnerContent = (
    <AnimatedView
      from={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'timing', duration: 300 }}
      className={`${getVariantStyles()} ${getOverlayStyles()}`}
      style={style}
    >
      {variant === 'pulse' ? (
        <AnimatedView
          from={{ scale: 0.8, opacity: 0.5 }}
          animate={{ scale: 1.2, opacity: 1 }}
          transition={{
            type: 'timing',
            duration: 1000,
            loop: true,
          }}
        >
          <View className="w-8 h-8 bg-blue-500 rounded-full" />
        </AnimatedView>
      ) : (
        <AnimatedView
          from={{ rotate: '0deg' }}
          animate={{ rotate: '360deg' }}
          transition={{
            type: 'timing',
            duration: 1000,
            loop: true,
          }}
        >
          <ActivityIndicator size={getSizeValue()} color={color} />
        </AnimatedView>
      )}

      {text && (
        <AnimatedView
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 300, delay: 200 }}
          className="mt-3"
        >
          <Text className="text-gray-600 text-sm font-medium" style={textStyle}>
            {text}
          </Text>
        </AnimatedView>
      )}
    </AnimatedView>
  );

  if (overlay) {
    return <View className="absolute inset-0 z-50">{spinnerContent}</View>;
  }

  return spinnerContent;
};

export default Spinner;
