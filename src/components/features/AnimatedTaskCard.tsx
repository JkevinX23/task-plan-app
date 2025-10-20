import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import { CheckCircle, Circle } from 'lucide-react-native';
import TaskCard, { TaskCardProps } from './TaskCard';

interface AnimatedTaskCardProps extends TaskCardProps {
  onCompleteWithAnimation?: () => void;
  animationDuration?: number;
}

const AnimatedTaskCard: React.FC<AnimatedTaskCardProps> = ({
  task,
  onPress,
  onComplete,
  onCompleteWithAnimation,
  animationDuration = 300,
  style,
  showActions = true,
  currentUser,
  assignedUser,
  onEdit,
  onDelete,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const checkmarkOpacity = useRef(new Animated.Value(0)).current;

  const isCompleted = () => !task.active;

  const handleComplete = () => {
    if (isCompleted()) return;

    // Start completion animation
    Animated.parallel([
      // Scale down the card
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: animationDuration * 0.3,
        useNativeDriver: true,
      }),
      // Fade out slightly
      Animated.timing(opacityAnim, {
        toValue: 0.8,
        duration: animationDuration * 0.3,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Show checkmark animation
      Animated.parallel([
        Animated.spring(checkmarkScale, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(checkmarkOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Call completion callback
        if (onCompleteWithAnimation) {
          onCompleteWithAnimation();
        } else if (onComplete) {
          onComplete();
        }

        // Reset animations after a delay
        global.setTimeout(() => {
          scaleAnim.setValue(1);
          opacityAnim.setValue(1);
          checkmarkScale.setValue(0);
          checkmarkOpacity.setValue(0);
        }, 500);
      });
    });
  };

  return (
    <View style={style}>
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        }}
      >
        <TaskCard
          task={task}
          onPress={onPress || (() => {})}
          onComplete={handleComplete}
          onEdit={onEdit || (() => {})}
          onDelete={onDelete || (() => {})}
          style={{ opacity: isCompleted() ? 0.75 : 1 }}
          showActions={showActions && !isCompleted()}
          {...(currentUser && { currentUser })}
          {...(assignedUser && { assignedUser })}
        />
      </Animated.View>

      {/* Completion Checkmark Overlay */}
      <Animated.View
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: [
            { translateX: -20 },
            { translateY: -20 },
            { scale: checkmarkScale },
          ],
          opacity: checkmarkOpacity,
        }}
        pointerEvents="none"
      >
        <View className="bg-green-500 rounded-full p-2">
          <CheckCircle size={32} className="text-white" />
        </View>
      </Animated.View>

      {/* Completion Success Message */}
      <Animated.View
        style={{
          position: 'absolute',
          bottom: -30,
          left: 0,
          right: 0,
          opacity: checkmarkOpacity,
          transform: [{ scale: checkmarkScale }],
        }}
        pointerEvents="none"
      >
        <AnimatedView
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 200, delay: 100 }}
          className="bg-green-500 px-3 py-1 rounded-full self-center"
        >
          <Text className="text-white text-sm font-medium">
            ✅ Tarefa concluída!
          </Text>
        </AnimatedView>
      </Animated.View>
    </View>
  );
};

/**
 * Task completion button with scale animation
 */
export const AnimatedCompleteButton: React.FC<{
  onPress: () => void;
  isCompleted: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ onPress, isCompleted, size = 'md', className = '' }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotationAnim = useRef(new Animated.Value(0)).current;

  const sizeClasses = {
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  const handlePress = () => {
    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Rotation animation
    Animated.timing(rotationAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      rotationAnim.setValue(0);
    });

    onPress();
  };

  const rotation = rotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }, { rotate: rotation }],
      }}
    >
      <TouchableOpacity
        onPress={handlePress}
        className={`${sizeClasses[size]} ${
          isCompleted ? 'bg-green-500' : 'bg-gray-200'
        } rounded-full ${className}`}
        activeOpacity={0.8}
      >
        {isCompleted ? (
          <CheckCircle size={iconSizes[size]} className="text-white" />
        ) : (
          <Circle size={iconSizes[size]} className="text-gray-600" />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default AnimatedTaskCard;
