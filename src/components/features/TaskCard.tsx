import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import { CheckCircle, Circle, Clock, AlertCircle } from 'lucide-react-native';
import Card from '@/components/ui/Card';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import { Task, User } from '@/models/schemas';

export interface TaskCardProps {
  task: Task;
  onPress?: () => void;
  onComplete?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  style?: ViewStyle;
  showActions?: boolean;
  currentUser?: User;
  assignedUser?: User;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onComplete,
  onEdit,
  onDelete,
  style,
  showActions = true,
  assignedUser,
}) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW':
        return 'success';
      case 'MEDIUM':
        return 'warning';
      case 'HIGH':
        return 'error';
      case 'URGENT':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'LOW':
        return '🟢';
      case 'MEDIUM':
        return '🟡';
      case 'HIGH':
        return '🟠';
      case 'URGENT':
        return '🔴';
      default:
        return '⚪';
    }
  };

  const getTaskTypeIcon = (type: string) => {
    switch (type) {
      case 'RECURRING':
        return '🔄';
      case 'ONE_TIME':
        return '📅';
      case 'NO_DEADLINE':
        return '⏰';
      default:
        return '📝';
    }
  };

  const isOverdue = () => {
    if (!task.nextExecutionAt) return false;
    return new Date(task.nextExecutionAt) < new Date();
  };

  const isCompleted = () => {
    return !task.active;
  };

  const getStatusIcon = () => {
    if (isCompleted()) return <CheckCircle size={16} />;
    if (isOverdue()) return <AlertCircle size={16} />;
    return <Circle size={16} />;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hoje';
    if (diffDays === 1) return 'Amanhã';
    if (diffDays === -1) return 'Ontem';
    if (diffDays > 0) return `Em ${diffDays} dias`;
    return `${Math.abs(diffDays)} dias atrás`;
  };

  return (
    <AnimatedView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 300 }}
    >
      <Card
        {...(onPress && { onPress })}
        pressable={!!onPress}
        style={
          [style, isCompleted() ? { opacity: 0.75 } : null].filter(
            Boolean
          ) as any
        }
      >
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center mb-2">
              <AnimatedView
                from={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'timing', duration: 200 }}
                className="mr-2"
              >
                {getStatusIcon()}
              </AnimatedView>

              <Text
                className={`text-lg font-semibold flex-1 ${isCompleted() ? 'line-through text-gray-500' : 'text-gray-900'}`}
                numberOfLines={2}
              >
                {task.title}
              </Text>
            </View>

            {task.description && (
              <Text className="text-sm text-gray-600 mb-2" numberOfLines={2}>
                {task.description}
              </Text>
            )}

            <View className="flex-row items-center flex-wrap">
              <Badge
                variant={getPriorityColor(task.priority)}
                size="sm"
                icon={
                  <Text className="text-xs">
                    {getPriorityIcon(task.priority)}
                  </Text>
                }
              >
                {task.priority}
              </Badge>

              <Badge
                variant="info"
                size="sm"
                icon={
                  <Text className="text-xs">{getTaskTypeIcon(task.type)}</Text>
                }
              >
                {task.type === 'RECURRING'
                  ? 'Recorrente'
                  : task.type === 'ONE_TIME'
                    ? 'Com data'
                    : 'Sem prazo'}
              </Badge>

              {task.nextExecutionAt && (
                <Badge
                  variant={isOverdue() ? 'error' : 'default'}
                  size="sm"
                  icon={<Clock size={12} />}
                >
                  {formatDate(task.nextExecutionAt)}
                </Badge>
              )}
            </View>
          </View>

          {assignedUser && (
            <AnimatedView
              from={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'timing', duration: 200, delay: 100 }}
            >
              <Avatar
                uri={assignedUser.pictureUrl || undefined}
                name={assignedUser.name}
                size="sm"
                showBorder
                borderColor={isCompleted() ? '#10b981' : '#d1d5db'}
              />
            </AnimatedView>
          )}
        </View>

        {task.tags && task.tags.length > 0 && (
          <View className="flex-row flex-wrap mb-3">
            {task.tags.map((tag, index) => (
              <AnimatedView
                key={tag.tagId}
                from={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: 'timing',
                  duration: 200,
                  delay: index * 50,
                }}
                className="mr-2 mb-1"
              >
                <Badge
                  variant="secondary"
                  size="sm"
                  style={{
                    backgroundColor: (tag.tag?.color || '#6b7280') + '20',
                  }}
                >
                  {tag.tag?.name || 'Tag'}
                </Badge>
              </AnimatedView>
            ))}
          </View>
        )}

        {showActions && !isCompleted() && (
          <AnimatedView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 300, delay: 200 }}
            className="flex-row items-center justify-between pt-3 border-t border-gray-200"
          >
            <TouchableOpacity
              onPress={onComplete}
              className="flex-row items-center bg-green-100 px-3 py-2 rounded-lg active:bg-green-200"
              activeOpacity={0.8}
            >
              <CheckCircle size={16} />
              <Text className="text-green-700 font-medium ml-2">Concluir</Text>
            </TouchableOpacity>

            <View className="flex-row items-center">
              {onEdit && (
                <TouchableOpacity
                  onPress={onEdit}
                  className="mr-3 p-2 active:bg-gray-100 rounded-lg"
                  activeOpacity={0.7}
                >
                  <Text className="text-blue-600 font-medium">Editar</Text>
                </TouchableOpacity>
              )}

              {onDelete && (
                <TouchableOpacity
                  onPress={onDelete}
                  className="p-2 active:bg-red-100 rounded-lg"
                  activeOpacity={0.7}
                >
                  <Text className="text-red-600 font-medium">Excluir</Text>
                </TouchableOpacity>
              )}
            </View>
          </AnimatedView>
        )}
      </Card>
    </AnimatedView>
  );
};

export default TaskCard;
