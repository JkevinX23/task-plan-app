import React from 'react';
import { View } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  className?: string;
  animation?: 'pulse' | 'wave' | 'none';
  speed?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  className = '',
  animation = 'pulse',
  speed = 1000,
}) => {
  const getAnimationProps = () => {
    switch (animation) {
      case 'pulse':
        return {
          from: { opacity: 0.3 },
          animate: { opacity: 0.7 },
          transition: {
            type: 'timing',
            duration: speed,
            loop: true,
            repeatReverse: true,
          },
        };
      case 'wave':
        return {
          from: { opacity: 0.3, scaleX: 0.8 },
          animate: { opacity: 0.7, scaleX: 1 },
          transition: {
            type: 'timing',
            duration: speed,
            loop: true,
            repeatReverse: true,
          },
        };
      default:
        return {};
    }
  };

  return (
    <AnimatedView
      {...getAnimationProps()}
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: '#E5E7EB', // gray-200
      }}
      className={`bg-gray-200 ${className}`}
    />
  );
};

/**
 * Skeleton for task card
 */
export const TaskCardSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <View className={`bg-white rounded-lg p-4 mb-3 shadow-sm ${className}`}>
      {/* Header with avatar and title */}
      <View className="flex-row items-center mb-3">
        <Skeleton width={40} height={40} borderRadius={20} className="mr-3" />
        <View className="flex-1">
          <Skeleton width="70%" height={16} className="mb-2" />
          <Skeleton width="50%" height={12} />
        </View>
        <Skeleton width={60} height={24} borderRadius={12} />
      </View>

      {/* Description */}
      <Skeleton width="100%" height={14} className="mb-3" />
      <Skeleton width="80%" height={14} className="mb-3" />

      {/* Tags */}
      <View className="flex-row mb-3">
        <Skeleton width={60} height={20} borderRadius={10} className="mr-2" />
        <Skeleton width={80} height={20} borderRadius={10} />
      </View>

      {/* Footer */}
      <View className="flex-row items-center justify-between">
        <Skeleton width={100} height={12} />
        <Skeleton width={80} height={12} />
      </View>
    </View>
  );
};

/**
 * Skeleton for task list
 */
export const TaskListSkeleton: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 5, className = '' }) => {
  return (
    <View className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <TaskCardSkeleton key={index} />
      ))}
    </View>
  );
};

/**
 * Skeleton for user profile
 */
export const ProfileSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <View className={`bg-white rounded-lg p-6 ${className}`}>
      {/* Avatar and name */}
      <View className="items-center mb-6">
        <Skeleton width={80} height={80} borderRadius={40} className="mb-4" />
        <Skeleton width={120} height={20} className="mb-2" />
        <Skeleton width={100} height={14} />
      </View>

      {/* Stats */}
      <View className="flex-row justify-around mb-6">
        <View className="items-center">
          <Skeleton width={40} height={24} className="mb-2" />
          <Skeleton width={60} height={12} />
        </View>
        <View className="items-center">
          <Skeleton width={40} height={24} className="mb-2" />
          <Skeleton width={60} height={12} />
        </View>
        <View className="items-center">
          <Skeleton width={40} height={24} className="mb-2" />
          <Skeleton width={60} height={12} />
        </View>
      </View>

      {/* Preferences */}
      <View>
        <Skeleton width="100%" height={16} className="mb-3" />
        <Skeleton width="80%" height={14} className="mb-2" />
        <Skeleton width="90%" height={14} />
      </View>
    </View>
  );
};

/**
 * Skeleton for house members
 */
export const MemberListSkeleton: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 3, className = '' }) => {
  return (
    <View className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          className="flex-row items-center p-3 bg-white rounded-lg mb-2"
        >
          <Skeleton width={40} height={40} borderRadius={20} className="mr-3" />
          <View className="flex-1">
            <Skeleton width="60%" height={16} className="mb-2" />
            <Skeleton width="40%" height={12} />
          </View>
          <Skeleton width={60} height={20} borderRadius={10} />
        </View>
      ))}
    </View>
  );
};

/**
 * Skeleton for dashboard stats
 */
export const StatsSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <View className={`flex-row justify-between ${className}`}>
      {Array.from({ length: 3 }).map((_, index) => (
        <View key={index} className="flex-1 mx-1">
          <View className="bg-white rounded-lg p-4 items-center">
            <Skeleton width={40} height={32} className="mb-2" />
            <Skeleton width={60} height={14} className="mb-1" />
            <Skeleton width={80} height={12} />
          </View>
        </View>
      ))}
    </View>
  );
};

/**
 * Skeleton for form fields
 */
export const FormSkeleton: React.FC<{
  fields?: number;
  className?: string;
}> = ({ fields = 3, className = '' }) => {
  return (
    <View className={className}>
      {Array.from({ length: fields }).map((_, index) => (
        <View key={index} className="mb-4">
          <Skeleton width="30%" height={14} className="mb-2" />
          <Skeleton width="100%" height={48} borderRadius={8} />
        </View>
      ))}
    </View>
  );
};
