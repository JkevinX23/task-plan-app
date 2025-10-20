import React from 'react';
import TaskCard, { TaskCardProps } from './TaskCard';

interface SwipeableTaskCardProps extends TaskCardProps {
  onSwipeComplete?: () => void;
  onSwipeDelete?: () => void;
  onSwipeEdit?: () => void;
  enableSwipe?: boolean;
  swipeThreshold?: number;
}

export default function SwipeableTaskCard({
  task,
  onPress,
  onComplete,
  onEdit,
  onDelete,
  style,
  showActions = true,
  currentUser,
  assignedUser,
}: SwipeableTaskCardProps) {
  // For now, just render a regular TaskCard
  // Swipe functionality can be implemented later with proper gesture handler
  return (
    <TaskCard
      task={task}
      onPress={onPress || (() => {})}
      onComplete={onComplete || (() => {})}
      onEdit={onEdit || (() => {})}
      onDelete={onDelete || (() => {})}
      {...(style && { style })}
      showActions={showActions}
      {...(currentUser && { currentUser })}
      {...(assignedUser && { assignedUser })}
    />
  );
}
