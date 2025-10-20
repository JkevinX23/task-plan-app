import React from 'react';
import { View, Text } from 'react-native';

export const TestComponent: React.FC = () => {
  return (
    <View className="flex-1 items-center justify-center bg-blue-500 p-4">
      <Text className="text-white text-xl font-bold">
        NativeWind está funcionando!
      </Text>
    </View>
  );
};
