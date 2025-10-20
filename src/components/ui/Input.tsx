import React, { forwardRef } from 'react';
import {
  TextInput,
  View,
  Text,
  TouchableOpacity,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import { Eye, EyeOff } from 'lucide-react-native';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  inputStyle?: ViewStyle;
  variant?: 'default' | 'filled' | 'outlined';
  size?: 'sm' | 'md' | 'lg';
  isPassword?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
}

const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      containerStyle,
      inputStyle,
      variant = 'default',
      size = 'md',
      isPassword = false,
      showPassword = false,
      onTogglePassword,
      ...props
    },
    ref
  ) => {
    const getVariantStyles = () => {
      const baseStyles = 'border rounded-lg flex-row items-center';

      switch (variant) {
        case 'default':
          return `${baseStyles} border-gray-300 bg-white focus:border-blue-500`;
        case 'filled':
          return `${baseStyles} border-transparent bg-gray-100 focus:bg-white focus:border-blue-500`;
        case 'outlined':
          return `${baseStyles} border-2 border-gray-300 bg-transparent focus:border-blue-500`;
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
          return 'px-4 py-4 min-h-[52px]';
        default:
          return 'px-4 py-3 min-h-[44px]';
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

    const getInputSizeStyles = () => {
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

    const hasError = !!error;
    const borderColor = hasError ? 'border-red-500' : 'border-gray-300';
    const focusBorderColor = hasError
      ? 'focus:border-red-500'
      : 'focus:border-blue-500';

    return (
      <View style={containerStyle} className="w-full">
        {label && (
          <AnimatedView
            from={{ opacity: 0, translateY: -5 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 200 }}
          >
            <Text
              className={`text-sm font-medium text-gray-700 mb-1 ${getTextSizeStyles()}`}
            >
              {label}
            </Text>
          </AnimatedView>
        )}

        <AnimatedView
          from={{ scale: 1 }}
          animate={{ scale: hasError ? 1.02 : 1 }}
          transition={{ type: 'timing', duration: 150 }}
        >
          <View
            className={`${getVariantStyles()} ${getSizeStyles()} ${borderColor} ${focusBorderColor}`}
            style={[hasError && { borderColor: '#ef4444' }, inputStyle]}
          >
            {leftIcon && (
              <AnimatedView
                from={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', duration: 200 }}
                className="mr-3"
              >
                {leftIcon}
              </AnimatedView>
            )}

            <TextInput
              ref={ref}
              className={`flex-1 ${getInputSizeStyles()} text-gray-900`}
              placeholderTextColor="#9ca3af"
              secureTextEntry={isPassword && !showPassword}
              {...props}
            />

            {isPassword && (
              <TouchableOpacity
                onPress={onTogglePassword}
                className="ml-3 p-1"
                activeOpacity={0.7}
              >
                <AnimatedView
                  from={{ opacity: 0, rotate: '0deg' }}
                  animate={{
                    opacity: 1,
                    rotate: showPassword ? '180deg' : '0deg',
                  }}
                  transition={{ type: 'timing', duration: 200 }}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </AnimatedView>
              </TouchableOpacity>
            )}

            {rightIcon && !isPassword && (
              <AnimatedView
                from={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', duration: 200 }}
                className="ml-3"
              >
                {rightIcon}
              </AnimatedView>
            )}
          </View>
        </AnimatedView>

        {(error || helperText) && (
          <AnimatedView
            from={{ opacity: 0, translateY: -5 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 200 }}
            className="mt-1"
          >
            <Text
              className={`text-sm ${hasError ? 'text-red-500' : 'text-gray-500'}`}
            >
              {error || helperText}
            </Text>
          </AnimatedView>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';

export default Input;
