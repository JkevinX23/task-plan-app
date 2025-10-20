import React from 'react';
import { View, Text } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import { WifiOff, Wifi } from 'lucide-react-native';
import { useConnectivity } from '@/services/connectivity';

interface OfflineIndicatorProps {
  showWhenOnline?: boolean;
  position?: 'top' | 'bottom';
  className?: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  showWhenOnline = false,
  position = 'top',
  className = '',
}) => {
  const { isOffline, type } = useConnectivity();

  // Don't show if online and showWhenOnline is false
  if (!isOffline && !showWhenOnline) {
    return null;
  }

  const isOnline = !isOffline;
  const connectionType = type || 'unknown';

  return (
    <AnimatedView
      from={{
        opacity: 0,
        translateY: position === 'top' ? -50 : 50,
      }}
      animate={{
        opacity: 1,
        translateY: 0,
      }}
      exit={{
        opacity: 0,
        translateY: position === 'top' ? -50 : 50,
      }}
      transition={{
        type: 'timing',
        duration: 300,
      }}
      className={`absolute ${position === 'top' ? 'top-0' : 'bottom-0'} left-0 right-0 z-50 ${className}`}
    >
      <View className={`px-4 py-2 ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}>
        <View className="flex-row items-center justify-center">
          {isOnline ? (
            <Wifi size={16} className="text-white mr-2" />
          ) : (
            <WifiOff size={16} className="text-white mr-2" />
          )}
          <Text className="text-white text-sm font-medium">
            {isOnline
              ? `Conectado (${connectionType})`
              : 'Sem conexão - Modo offline'}
          </Text>
        </View>
      </View>
    </AnimatedView>
  );
};

/**
 * Badge component for showing online/offline status
 */
export const ConnectivityBadge: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}> = ({ size = 'md', showText = true, className = '' }) => {
  const { isOffline } = useConnectivity();
  const isOnline = !isOffline;

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <View className={`flex-row items-center ${className}`}>
      <View
        className={`${sizeClasses[size]} rounded-full ${
          isOnline ? 'bg-green-500' : 'bg-red-500'
        }`}
      />
      {showText && (
        <Text className={`${textSizeClasses[size]} text-gray-600 ml-2`}>
          {isOnline ? 'Online' : 'Offline'}
        </Text>
      )}
    </View>
  );
};

/**
 * Banner component for showing connectivity status
 */
export const ConnectivityBanner: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const { isOffline } = useConnectivity();
  const isOnline = !isOffline;

  if (isOnline) {
    return null;
  }

  return (
    <AnimatedView
      from={{ opacity: 0, scaleY: 0 }}
      animate={{ opacity: 1, scaleY: 1 }}
      exit={{ opacity: 0, scaleY: 0 }}
      transition={{ type: 'timing', duration: 200 }}
      className={`bg-red-500 px-4 py-2 ${className}`}
    >
      <View className="flex-row items-center justify-center">
        <WifiOff size={16} className="text-white mr-2" />
        <Text className="text-white text-sm font-medium text-center">
          Você está offline. Algumas funcionalidades podem estar limitadas.
        </Text>
      </View>
    </AnimatedView>
  );
};
