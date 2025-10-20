import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import { Crown, User, Shield } from 'lucide-react-native';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import { User as UserType } from '@/models/schemas';

export interface MemberAvatarProps {
  user: UserType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  showRole?: boolean;
  showStatus?: boolean;
  onPress?: () => void;
  variant?: 'default' | 'minimal' | 'card';
  isOnline?: boolean;
  isCurrentUser?: boolean;
}

const MemberAvatar: React.FC<MemberAvatarProps> = ({
  user,
  size = 'md',
  showName = true,
  showRole = false,
  showStatus = false,
  onPress,
  variant = 'default',
  isOnline = false,
  isCurrentUser = false,
}) => {
  const getRoleConfig = (role: string) => {
    switch (role) {
      case 'OWNER':
        return {
          icon: <Crown size={12} />,
          text: 'Proprietário',
          variant: 'warning' as const,
          color: '#f59e0b',
        };
      case 'ADMIN':
        return {
          icon: <Shield size={12} />,
          text: 'Administrador',
          variant: 'primary' as const,
          color: '#3b82f6',
        };
      case 'MEMBER':
        return {
          icon: <User size={12} />,
          text: 'Membro',
          variant: 'default' as const,
          color: '#6b7280',
        };
      default:
        return {
          icon: <User size={12} />,
          text: 'Membro',
          variant: 'default' as const,
          color: '#6b7280',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          avatar: 'sm' as const,
          name: 'text-xs',
          role: 'text-xs',
          container: 'p-2',
        };
      case 'md':
        return {
          avatar: 'md' as const,
          name: 'text-sm',
          role: 'text-xs',
          container: 'p-3',
        };
      case 'lg':
        return {
          avatar: 'lg' as const,
          name: 'text-base',
          role: 'text-sm',
          container: 'p-4',
        };
      case 'xl':
        return {
          avatar: 'xl' as const,
          name: 'text-lg',
          role: 'text-base',
          container: 'p-6',
        };
      default:
        return {
          avatar: 'md' as const,
          name: 'text-sm',
          role: 'text-xs',
          container: 'p-3',
        };
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'minimal':
        return 'bg-transparent';
      case 'card':
        return 'bg-white rounded-lg shadow-sm border border-gray-200';
      default:
        return 'bg-gray-50 rounded-lg';
    }
  };

  const getStatusColor = () => {
    if (isOnline) return '#10b981';
    return '#6b7280';
  };

  const getStatusText = () => {
    if (isOnline) return 'Online';
    return 'Offline';
  };

  const sizeStyles = getSizeStyles();
  const roleConfig = getRoleConfig(user.role);

  const content = (
    <AnimatedView
      from={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'timing', duration: 200 }}
      className={`${getVariantStyles()} ${sizeStyles.container} items-center`}
    >
      <View className="relative">
        <Avatar
          uri={user.pictureUrl || undefined}
          name={user.name}
          size={sizeStyles.avatar}
          showBorder
          borderColor={
            isCurrentUser ? '#3b82f6' : isOnline ? '#10b981' : '#d1d5db'
          }
        />

        {showStatus && (
          <AnimatedView
            from={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'timing', duration: 200, delay: 100 }}
            className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
            style={{ backgroundColor: getStatusColor() }}
          />
        )}

        {isCurrentUser && (
          <AnimatedView
            from={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'timing', duration: 200, delay: 100 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full items-center justify-center"
          >
            <Text className="text-white text-xs font-bold">✓</Text>
          </AnimatedView>
        )}
      </View>

      {showName && (
        <AnimatedView
          from={{ opacity: 0, translateY: 5 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 200, delay: 150 }}
          className="mt-2 items-center"
        >
          <Text
            className={`${sizeStyles.name} font-medium text-gray-900 text-center`}
            numberOfLines={1}
          >
            {user.name}
          </Text>

          {showRole && (
            <AnimatedView
              from={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'timing', duration: 200, delay: 200 }}
              className="mt-1"
            >
              <Badge
                variant={roleConfig.variant}
                size="sm"
                icon={roleConfig.icon}
              >
                {roleConfig.text}
              </Badge>
            </AnimatedView>
          )}

          {showStatus && (
            <AnimatedView
              from={{ opacity: 0, translateY: 2 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 200, delay: 250 }}
              className="mt-1"
            >
              <Text
                className={`${sizeStyles.role} text-center`}
                style={{ color: getStatusColor() }}
              >
                {getStatusText()}
              </Text>
            </AnimatedView>
          )}
        </AnimatedView>
      )}
    </AnimatedView>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

export default MemberAvatar;
