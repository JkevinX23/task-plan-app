import React, { useRef, useEffect } from 'react';
import { View, Text, Animated, RefreshControl } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import { RefreshCw, CheckCircle, AlertCircle } from 'lucide-react-native';

interface AnimatedPullToRefreshProps {
  refreshing: boolean;
  onRefresh: () => void;
  children: React.ReactNode;
  threshold?: number;
  className?: string;
}

const AnimatedPullToRefresh: React.FC<AnimatedPullToRefreshProps> = ({
  refreshing,
  onRefresh,
  children,
  threshold = 80,
  className = '',
}) => {
  const pullDistance = useRef(new Animated.Value(0)).current;
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (refreshing) {
      // Start rotation animation
      Animated.loop(
        Animated.timing(rotationAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ).start();

      // Scale and opacity animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.2,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Reset animations
      rotationAnim.setValue(0);
      scaleAnim.setValue(1);
      opacityAnim.setValue(0);
    }
  }, [refreshing]);

  const rotation = rotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const pullOpacity = pullDistance.interpolate({
    inputRange: [0, threshold],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const pullScale = pullDistance.interpolate({
    inputRange: [0, threshold],
    outputRange: [0.8, 1.2],
    extrapolate: 'clamp',
  });

  return (
    <View className={`flex-1 ${className}`}>
      {/* Pull to refresh indicator */}
      <Animated.View
        style={{
          position: 'absolute',
          top: -60,
          left: 0,
          right: 0,
          alignItems: 'center',
          opacity: pullOpacity,
          transform: [{ scale: pullScale }],
        }}
        pointerEvents="none"
      >
        <AnimatedView
          from={{ opacity: 0, translateY: -20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 200 }}
          className="bg-white rounded-full p-3 shadow-lg"
        >
          <Animated.View
            style={{
              transform: [{ rotate: rotation }],
            }}
          >
            <RefreshCw size={24} className="text-blue-500" />
          </Animated.View>
        </AnimatedView>
      </Animated.View>

      {/* Main content with refresh control */}
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        progressViewOffset={60}
        colors={['#3b82f6']} // Android
        tintColor="#3b82f6" // iOS
        title="Atualizando..."
        titleColor="#6b7280"
      >
        {children}
      </RefreshControl>
    </View>
  );
};

/**
 * Custom refresh indicator with animations
 */
export const CustomRefreshIndicator: React.FC<{
  refreshing: boolean;
  pullDistance: number;
  threshold?: number;
  className?: string;
}> = ({ refreshing, pullDistance, threshold = 80, className = '' }) => {
  const rotationAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (refreshing) {
      // Continuous rotation
      Animated.loop(
        Animated.timing(rotationAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      rotationAnim.setValue(0);
    }
  }, [refreshing]);

  const rotation = rotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const opacity = pullDistance > 0 ? 1 : 0;
  const scale = Math.min(pullDistance / threshold, 1.2);

  return (
    <AnimatedView
      from={{ opacity: 0, translateY: -20 }}
      animate={{ opacity, translateY: 0 }}
      transition={{ type: 'timing', duration: 200 }}
      className={`items-center ${className}`}
    >
      <Animated.View
        style={{
          transform: [{ rotate: rotation }, { scale }],
        }}
        className="bg-white rounded-full p-3 shadow-lg"
      >
        {refreshing ? (
          <RefreshCw size={24} className="text-blue-500" />
        ) : pullDistance > threshold ? (
          <CheckCircle size={24} className="text-green-500" />
        ) : (
          <RefreshCw size={24} className="text-gray-400" />
        )}
      </Animated.View>

      <Text className="text-gray-500 text-sm mt-2">
        {refreshing
          ? 'Atualizando...'
          : pullDistance > threshold
            ? 'Solte para atualizar'
            : 'Puxe para atualizar'}
      </Text>
    </AnimatedView>
  );
};

/**
 * Success/Error feedback for refresh
 */
export const RefreshFeedback: React.FC<{
  type: 'success' | 'error' | 'loading';
  message?: string;
  visible: boolean;
  onHide: () => void;
}> = ({ type, message, visible, onHide }) => {
  useEffect(() => {
    if (visible) {
      const timer = global.setTimeout(() => {
        onHide();
      }, 2000);
      return () => global.clearTimeout(timer);
    }
    return undefined;
  }, [visible, onHide]);

  if (!visible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} className="text-green-500" />;
      case 'error':
        return <AlertCircle size={20} className="text-red-500" />;
      case 'loading':
        return <RefreshCw size={20} className="text-blue-500" />;
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'loading':
        return 'bg-blue-500';
    }
  };

  return (
    <AnimatedView
      from={{ opacity: 0, translateY: -20 }}
      animate={{ opacity: 1, translateY: 0 }}
      exit={{ opacity: 0, translateY: -20 }}
      transition={{ type: 'timing', duration: 300 }}
      className={`${getBackgroundColor()} px-4 py-2 rounded-lg mx-4 mb-2`}
    >
      <View className="flex-row items-center">
        {getIcon()}
        <Text className="text-white font-medium ml-2">
          {message || 'Atualizado com sucesso!'}
        </Text>
      </View>
    </AnimatedView>
  );
};

export default AnimatedPullToRefresh;
