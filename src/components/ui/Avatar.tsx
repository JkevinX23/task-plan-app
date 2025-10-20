import React from 'react';
import { Text, Image, TouchableOpacity, ViewStyle } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';

export interface AvatarProps {
  uri?: string | undefined;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'circular' | 'rounded' | 'square';
  backgroundColor?: string;
  textColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
  showBorder?: boolean;
  borderColor?: string;
  fallbackText?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  uri,
  name,
  size = 'md',
  variant = 'circular',
  backgroundColor = '#e5e7eb',
  textColor = '#374151',
  onPress,
  style,
  disabled = false,
  showBorder = false,
  borderColor = '#d1d5db',
  fallbackText,
}) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'xs':
        return 'w-6 h-6';
      case 'sm':
        return 'w-8 h-8';
      case 'md':
        return 'w-10 h-10';
      case 'lg':
        return 'w-12 h-12';
      case 'xl':
        return 'w-16 h-16';
      case '2xl':
        return 'w-20 h-20';
      default:
        return 'w-10 h-10';
    }
  };

  const getTextSizeStyles = () => {
    switch (size) {
      case 'xs':
        return 'text-xs';
      case 'sm':
        return 'text-sm';
      case 'md':
        return 'text-base';
      case 'lg':
        return 'text-lg';
      case 'xl':
        return 'text-xl';
      case '2xl':
        return 'text-2xl';
      default:
        return 'text-base';
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'circular':
        return 'rounded-full';
      case 'rounded':
        return 'rounded-lg';
      case 'square':
        return 'rounded-none';
      default:
        return 'rounded-full';
    }
  };

  const getBorderStyles = () => {
    if (!showBorder) return '';
    return `border-2 border-${borderColor}`;
  };

  const getDisabledStyles = () => {
    return disabled ? 'opacity-50' : '';
  };

  const getInitials = (fullName?: string) => {
    if (!fullName) return fallbackText || '?';

    const names = fullName.trim().split(' ');
    if (names.length === 1) {
      return names[0]?.charAt(0).toUpperCase() || '?';
    }

    return (
      (names[0]?.charAt(0) || '') + (names[names.length - 1]?.charAt(0) || '')
    ).toUpperCase();
  };

  const getBackgroundColor = () => {
    if (backgroundColor.startsWith('#')) {
      return backgroundColor;
    }

    // Generate color from name if no backgroundColor provided
    if (!backgroundColor || backgroundColor === '#e5e7eb') {
      const colors = [
        '#ef4444',
        '#f97316',
        '#f59e0b',
        '#eab308',
        '#84cc16',
        '#22c55e',
        '#10b981',
        '#14b8a6',
        '#06b6d4',
        '#0ea5e9',
        '#3b82f6',
        '#6366f1',
        '#8b5cf6',
        '#a855f7',
        '#d946ef',
        '#ec4899',
        '#f43f5e',
      ];

      if (name) {
        const hash = name.split('').reduce((acc, char) => {
          return acc + char.charCodeAt(0);
        }, 0);
        return colors[hash % colors.length];
      }
    }

    return backgroundColor;
  };

  const avatarContent = (
    <AnimatedView
      from={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'timing', duration: 200 }}
      className={`${getSizeStyles()} ${getVariantStyles()} ${getBorderStyles()} ${getDisabledStyles()} items-center justify-center overflow-hidden`}
      style={[
        {
          backgroundColor: getBackgroundColor(),
        },
        style,
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          className={`${getSizeStyles()} ${getVariantStyles()}`}
          resizeMode="cover"
          onError={() => {
            // Fallback to initials if image fails to load
            console.log('Image failed to load, falling back to initials');
          }}
        />
      ) : (
        <Text
          className={`${getTextSizeStyles()} font-semibold`}
          style={{ color: textColor }}
        >
          {getInitials(name)}
        </Text>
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
        {avatarContent}
      </TouchableOpacity>
    );
  }

  return avatarContent;
};

export default Avatar;
