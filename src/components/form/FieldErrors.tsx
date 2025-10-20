import React from 'react';
import { View, Text } from 'react-native';

interface FieldErrorsProps {
  errors?: string[];
}

/**
 * Component to display multiple validation errors for a field
 * Used to show detailed validation errors from the API
 */
export const FieldErrors: React.FC<FieldErrorsProps> = ({ errors }) => {
  if (!errors || errors.length === 0) {
    return null;
  }

  return (
    <View className="mt-1 space-y-1">
      {errors.map((error, index) => (
        <Text key={index} className="text-xs text-red-600">
          • {error}
        </Text>
      ))}
    </View>
  );
};
