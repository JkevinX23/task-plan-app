import React from 'react';
import { View, Text } from 'react-native';
import { Check, X } from 'lucide-react-native';
import {
  checkPasswordRequirements,
  calculatePasswordStrength,
} from '@/utils/validation';
import { PASSWORD_REQUIREMENTS } from '@/constants/validation';

interface PasswordStrengthIndicatorProps {
  password: string;
  showRequirements?: boolean;
}

/**
 * Component to display password strength and requirements
 * Shows visual feedback in real-time as user types
 */
export const PasswordStrengthIndicator: React.FC<
  PasswordStrengthIndicatorProps
> = ({ password, showRequirements = true }) => {
  if (!password) {
    return null;
  }

  const requirements = checkPasswordRequirements(password);
  const strength = calculatePasswordStrength(password);

  // Determine strength level and color
  let strengthText = '';
  let strengthColor = '';

  if (strength < 40) {
    strengthText = 'Fraca';
    strengthColor = 'bg-red-500';
  } else if (strength < 70) {
    strengthText = 'Média';
    strengthColor = 'bg-yellow-500';
  } else if (strength < 100) {
    strengthText = 'Boa';
    strengthColor = 'bg-blue-500';
  } else {
    strengthText = 'Forte';
    strengthColor = 'bg-green-500';
  }

  const requirementLabels = [
    { key: 'minLength', label: PASSWORD_REQUIREMENTS[0] },
    { key: 'hasUppercase', label: PASSWORD_REQUIREMENTS[1] },
    { key: 'hasLowercase', label: PASSWORD_REQUIREMENTS[2] },
    { key: 'hasNumber', label: PASSWORD_REQUIREMENTS[3] },
    { key: 'hasSpecialChar', label: PASSWORD_REQUIREMENTS[4] },
  ];

  return (
    <View className="mt-2">
      {/* Strength Bar */}
      <View className="mb-2">
        <View className="flex-row items-center justify-between mb-1">
          <Text className="text-xs text-gray-600">Força da senha:</Text>
          <Text
            className={`text-xs font-semibold ${
              strength < 40
                ? 'text-red-600'
                : strength < 70
                  ? 'text-yellow-600'
                  : strength < 100
                    ? 'text-blue-600'
                    : 'text-green-600'
            }`}
          >
            {strengthText}
          </Text>
        </View>
        <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <View
            className={`h-full ${strengthColor} transition-all duration-300`}
            style={{ width: `${strength}%` }}
          />
        </View>
      </View>

      {/* Requirements List */}
      {showRequirements && (
        <View className="space-y-1">
          {requirementLabels.map(({ key, label }) => {
            const isMet = requirements[key as keyof typeof requirements];
            return (
              <View key={key} className="flex-row items-center">
                {isMet ? (
                  <Check size={14} className="text-green-600 mr-1" />
                ) : (
                  <X size={14} className="text-gray-400 mr-1" />
                )}
                <Text
                  className={`text-xs ${
                    isMet ? 'text-green-600' : 'text-gray-500'
                  }`}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};
