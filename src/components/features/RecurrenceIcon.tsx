import React from 'react';
import { Text } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import {
  RotateCcw,
  Calendar,
  Clock,
  Repeat,
  Sun,
  Moon,
  CalendarDays,
} from 'lucide-react-native';

export interface RecurrenceIconProps {
  type: 'RECURRING' | 'ONE_TIME' | 'NO_DEADLINE';
  frequency?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval?: number;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  showText?: boolean;
  variant?: 'default' | 'minimal' | 'outlined';
}

const RecurrenceIcon: React.FC<RecurrenceIconProps> = ({
  type,
  frequency,
  interval = 1,
  size = 'md',
  color = '#6b7280',
  showText = false,
  variant = 'default',
}) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { icon: 16, text: 'text-xs' };
      case 'md':
        return { icon: 20, text: 'text-sm' };
      case 'lg':
        return { icon: 24, text: 'text-base' };
      default:
        return { icon: 20, text: 'text-sm' };
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'minimal':
        return 'bg-transparent';
      case 'outlined':
        return 'bg-transparent border border-gray-300';
      default:
        return 'bg-gray-100';
    }
  };

  const getIconConfig = () => {
    switch (type) {
      case 'RECURRING':
        if (frequency === 'DAILY') {
          return {
            icon: <Sun size={getSizeStyles().icon} />,
            text: interval > 1 ? `A cada ${interval} dias` : 'Diariamente',
            shortText: interval > 1 ? `${interval}d` : 'Dia',
          };
        }
        if (frequency === 'WEEKLY') {
          return {
            icon: <Calendar size={getSizeStyles().icon} />,
            text: interval > 1 ? `A cada ${interval} semanas` : 'Semanalmente',
            shortText: interval > 1 ? `${interval}s` : 'Sem',
          };
        }
        if (frequency === 'MONTHLY') {
          return {
            icon: <CalendarDays size={getSizeStyles().icon} />,
            text: interval > 1 ? `A cada ${interval} meses` : 'Mensalmente',
            shortText: interval > 1 ? `${interval}m` : 'Mês',
          };
        }
        if (frequency === 'YEARLY') {
          return {
            icon: <Moon size={getSizeStyles().icon} />,
            text: interval > 1 ? `A cada ${interval} anos` : 'Anualmente',
            shortText: interval > 1 ? `${interval}a` : 'Ano',
          };
        }
        return {
          icon: <Repeat size={getSizeStyles().icon} />,
          text: 'Recorrente',
          shortText: 'Rec',
        };
      case 'ONE_TIME':
        return {
          icon: <Calendar size={getSizeStyles().icon} />,
          text: 'Com data',
          shortText: 'Data',
        };
      case 'NO_DEADLINE':
        return {
          icon: <Clock size={getSizeStyles().icon} />,
          text: 'Sem prazo',
          shortText: 'Sem prazo',
        };
      default:
        return {
          icon: <RotateCcw size={getSizeStyles().icon} />,
          text: 'Tarefa',
          shortText: 'Tarefa',
        };
    }
  };

  const getContainerStyles = () => {
    const baseStyles = 'flex-row items-center rounded-lg px-2 py-1';
    const sizeStyles =
      size === 'sm'
        ? 'px-1.5 py-0.5'
        : size === 'lg'
          ? 'px-3 py-2'
          : 'px-2 py-1';
    return `${baseStyles} ${sizeStyles} ${getVariantStyles()}`;
  };

  const config = getIconConfig();
  const sizeStyles = getSizeStyles();

  if (variant === 'minimal') {
    return (
      <AnimatedView
        from={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'timing', duration: 200 }}
        className="flex-row items-center"
      >
        <AnimatedView
          from={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'timing', duration: 200, delay: 100 }}
          className="mr-1"
        >
          {config.icon}
        </AnimatedView>
        {showText && (
          <Text className={`${sizeStyles.text} font-medium`} style={{ color }}>
            {config.text}
          </Text>
        )}
      </AnimatedView>
    );
  }

  return (
    <AnimatedView
      from={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'timing', duration: 200 }}
      className={getContainerStyles()}
    >
      <AnimatedView
        from={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'timing', duration: 200, delay: 100 }}
        className="mr-1"
      >
        {config.icon}
      </AnimatedView>
      {showText && (
        <AnimatedView
          from={{ opacity: 0, translateX: -5 }}
          animate={{ opacity: 1, translateX: 0 }}
          transition={{ type: 'timing', duration: 200, delay: 200 }}
        >
          <Text className={`${sizeStyles.text} font-medium text-gray-700`}>
            {config.text}
          </Text>
        </AnimatedView>
      )}
    </AnimatedView>
  );
};

export default RecurrenceIcon;
