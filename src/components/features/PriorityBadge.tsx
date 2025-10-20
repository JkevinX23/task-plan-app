import React from 'react';
import { Text } from 'react-native';
import AnimatedView from '@/components/ui/AnimatedView';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
} from 'lucide-react-native';
import Badge from '@/components/ui/Badge';

export interface PriorityBadgeProps {
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  showText?: boolean;
  variant?: 'default' | 'minimal' | 'outlined';
}

const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'md',
  showIcon = true,
  showText = true,
  variant = 'default',
}) => {
  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'LOW':
        return {
          variant: 'success' as const,
          icon: <CheckCircle size={16} />,
          text: 'Baixa',
          color: '#10b981',
          bgColor: '#dcfce7',
        };
      case 'MEDIUM':
        return {
          variant: 'warning' as const,
          icon: <Info size={16} />,
          text: 'Média',
          color: '#f59e0b',
          bgColor: '#fef3c7',
        };
      case 'HIGH':
        return {
          variant: 'error' as const,
          icon: <AlertCircle size={16} />,
          text: 'Alta',
          color: '#ef4444',
          bgColor: '#fee2e2',
        };
      case 'URGENT':
        return {
          variant: 'error' as const,
          icon: <AlertTriangle size={16} />,
          text: 'Urgente',
          color: '#dc2626',
          bgColor: '#fecaca',
        };
      default:
        return {
          variant: 'default' as const,
          icon: <Info size={16} />,
          text: 'Normal',
          color: '#6b7280',
          bgColor: '#f3f4f6',
        };
    }
  };

  const config = getPriorityConfig(priority);

  if (variant === 'minimal') {
    return (
      <AnimatedView
        from={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'timing', duration: 200 }}
        className="flex-row items-center"
      >
        {showIcon && (
          <AnimatedView
            from={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'timing', duration: 200, delay: 100 }}
            className="mr-1"
          >
            {config.icon}
          </AnimatedView>
        )}
        {showText && (
          <Text
            className={`font-medium ${size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'}`}
            style={{ color: config.color }}
          >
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
    >
      <Badge
        variant={config.variant}
        size={size}
        icon={showIcon ? config.icon : undefined}
        style={
          variant === 'outlined'
            ? {
                backgroundColor: 'transparent',
                borderColor: config.color,
              }
            : {}
        }
      >
        {showText ? config.text : priority}
      </Badge>
    </AnimatedView>
  );
};

export default PriorityBadge;
