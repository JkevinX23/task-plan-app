import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Repeat } from 'lucide-react-native';

export interface RecurrencePatternData {
  freq: 'daily' | 'weekly' | 'monthly';
  interval: number;
  byWeekDay?: number[]; // 0 = Sunday, 1 = Monday, etc.
  byMonthDay?: number[]; // For monthly recurrence
}

export interface RecurrencePatternProps {
  value: RecurrencePatternData;
  onChange: (pattern: RecurrencePatternData) => void;
  className?: string;
}

const WEEK_DAYS = [
  { day: 0, label: 'Dom', short: 'D' },
  { day: 1, label: 'Seg', short: 'S' },
  { day: 2, label: 'Ter', short: 'T' },
  { day: 3, label: 'Qua', short: 'Q' },
  { day: 4, label: 'Qui', short: 'Q' },
  { day: 5, label: 'Sex', short: 'S' },
  { day: 6, label: 'Sáb', short: 'S' },
];

export function RecurrencePattern({
  value,
  onChange,
  className = '',
}: RecurrencePatternProps) {
  const [pattern, setPattern] = useState<RecurrencePatternData>(value);

  const updatePattern = (updates: Partial<RecurrencePatternData>) => {
    const newPattern = { ...pattern, ...updates };
    setPattern(newPattern);
    onChange(newPattern);
  };

  const toggleWeekDay = (day: number) => {
    const currentDays = pattern.byWeekDay || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day];

    updatePattern({ byWeekDay: newDays });
  };

  const getFrequencyLabel = (freq: string) => {
    switch (freq) {
      case 'daily':
        return 'Diária';
      case 'weekly':
        return 'Semanal';
      case 'monthly':
        return 'Mensal';
      default:
        return freq;
    }
  };

  const getIntervalLabel = (freq: string, interval: number) => {
    switch (freq) {
      case 'daily':
        return interval === 1 ? 'Todos os dias' : `A cada ${interval} dias`;
      case 'weekly':
        return interval === 1 ? 'Toda semana' : `A cada ${interval} semanas`;
      case 'monthly':
        return interval === 1 ? 'Todo mês' : `A cada ${interval} meses`;
      default:
        return `${interval}`;
    }
  };

  return (
    <View
      className={`bg-white border border-gray-300 rounded-lg p-4 ${className}`}
    >
      {/* Header */}
      <View className="flex-row items-center mb-4">
        <Repeat size={20} className="text-gray-500 mr-2" />
        <Text className="text-sm font-medium text-gray-700">
          Padrão de Recorrência
        </Text>
      </View>

      {/* Frequency Selection */}
      <View className="mb-4">
        <Text className="text-xs text-gray-600 mb-2">Frequência</Text>
        <View className="flex-row space-x-2">
          {(['daily', 'weekly', 'monthly'] as const).map(freq => (
            <TouchableOpacity
              key={freq}
              onPress={() => updatePattern({ freq: freq })}
              className={`flex-1 py-2 px-3 rounded-lg border ${
                pattern.freq === freq
                  ? 'bg-blue-500 border-blue-500'
                  : 'bg-white border-gray-300'
              }`}
            >
              <Text
                className={`text-center text-sm font-medium ${
                  pattern.freq === freq ? 'text-white' : 'text-gray-700'
                }`}
              >
                {getFrequencyLabel(freq)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Interval */}
      <View className="mb-4">
        <Text className="text-xs text-gray-600 mb-2">
          {pattern.freq === 'daily'
            ? 'A cada quantos dias?'
            : pattern.freq === 'weekly'
              ? 'A cada quantas semanas?'
              : 'A cada quantos meses?'}
        </Text>
        <View className="flex-row items-center">
          <TextInput
            value={pattern.interval.toString()}
            onChangeText={text => {
              const interval = parseInt(text) || 1;
              updatePattern({ interval: Math.max(1, interval) });
            }}
            keyboardType="numeric"
            className="bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 w-20 text-center"
          />
          <Text className="ml-2 text-sm text-gray-600">
            {pattern.freq === 'daily'
              ? 'dia(s)'
              : pattern.freq === 'weekly'
                ? 'semana(s)'
                : 'mês(es)'}
          </Text>
        </View>
      </View>

      {/* Week Days (for weekly recurrence) */}
      {pattern.freq === 'weekly' && (
        <View className="mb-4">
          <Text className="text-xs text-gray-600 mb-2">Dias da semana</Text>
          <View className="flex-row flex-wrap">
            {WEEK_DAYS.map(({ day, short }) => (
              <TouchableOpacity
                key={day}
                onPress={() => toggleWeekDay(day)}
                className={`w-12 h-12 rounded-lg border mr-2 mb-2 justify-center items-center ${
                  pattern.byWeekDay?.includes(day)
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-white border-gray-300'
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    pattern.byWeekDay?.includes(day)
                      ? 'text-white'
                      : 'text-gray-700'
                  }`}
                >
                  {short}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {pattern.byWeekDay && pattern.byWeekDay.length > 0 && (
            <Text className="text-xs text-gray-500 mt-2">
              Selecionados:{' '}
              {pattern.byWeekDay.map(day => WEEK_DAYS[day]?.label).join(', ')}
            </Text>
          )}
        </View>
      )}

      {/* Month Days (for monthly recurrence) */}
      {pattern.freq === 'monthly' && (
        <View className="mb-4">
          <Text className="text-xs text-gray-600 mb-2">Dias do mês</Text>
          <View className="flex-row flex-wrap">
            {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
              <TouchableOpacity
                key={day}
                onPress={() => {
                  const currentDays = pattern.byMonthDay || [];
                  const newDays = currentDays.includes(day)
                    ? currentDays.filter(d => d !== day)
                    : [...currentDays, day];
                  updatePattern({ byMonthDay: newDays });
                }}
                className={`w-8 h-8 rounded border mr-1 mb-1 justify-center items-center ${
                  pattern.byMonthDay?.includes(day)
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-white border-gray-300'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    pattern.byMonthDay?.includes(day)
                      ? 'text-white'
                      : 'text-gray-700'
                  }`}
                >
                  {day}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {pattern.byMonthDay && pattern.byMonthDay.length > 0 && (
            <Text className="text-xs text-gray-500 mt-2">
              Dias selecionados: {pattern.byMonthDay.join(', ')}
            </Text>
          )}
        </View>
      )}

      {/* Summary */}
      <View className="bg-gray-50 rounded-lg p-3">
        <Text className="text-sm text-gray-700">
          <Text className="font-medium">Resumo:</Text>{' '}
          {getIntervalLabel(pattern.freq, pattern.interval)}
          {pattern.freq === 'weekly' &&
            pattern.byWeekDay &&
            pattern.byWeekDay.length > 0 && (
              <Text>
                {' '}
                nos dias{' '}
                {pattern.byWeekDay.map(day => WEEK_DAYS[day]?.label).join(', ')}
              </Text>
            )}
          {pattern.freq === 'monthly' &&
            pattern.byMonthDay &&
            pattern.byMonthDay.length > 0 && (
              <Text> nos dias {pattern.byMonthDay.join(', ')}</Text>
            )}
        </Text>
      </View>
    </View>
  );
}
