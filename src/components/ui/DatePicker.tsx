import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar, Clock } from 'lucide-react-native';

export interface DatePickerProps {
  value?: Date | undefined;
  onChange: (date: Date) => void;
  mode?: 'date' | 'time' | 'datetime';
  placeholder?: string;
  disabled?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  mode = 'date',
  placeholder = 'Selecionar data',
  disabled = false,
  minimumDate,
  maximumDate,
  className = '',
}: DatePickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState(value || new Date());

  const handleConfirm = () => {
    onChange(tempDate);
    setShowPicker(false);
  };

  const handleCancel = () => {
    setTempDate(value || new Date());
    setShowPicker(false);
  };

  const formatDate = (date: Date) => {
    if (mode === 'time') {
      return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } else if (mode === 'datetime') {
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } else {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    }
  };

  const getIcon = () => {
    if (mode === 'time') {
      return <Clock size={20} className="text-gray-500" />;
    }
    return <Calendar size={20} className="text-gray-500" />;
  };

  return (
    <View className={className}>
      <TouchableOpacity
        onPress={() => !disabled && setShowPicker(true)}
        disabled={disabled}
        className={`bg-white border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between ${
          disabled ? 'opacity-50' : ''
        }`}
      >
        <View className="flex-row items-center flex-1">
          {getIcon()}
          <Text
            className={`ml-3 text-gray-900 ${!value ? 'text-gray-500' : ''}`}
          >
            {value ? formatDate(value) : placeholder}
          </Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={showPicker}
        transparent
        animationType="slide"
        onRequestClose={handleCancel}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-lg font-semibold text-gray-900">
                Selecionar{' '}
                {mode === 'time'
                  ? 'Hora'
                  : mode === 'datetime'
                    ? 'Data e Hora'
                    : 'Data'}
              </Text>
              <TouchableOpacity onPress={handleCancel}>
                <Text className="text-blue-500 font-medium">Cancelar</Text>
              </TouchableOpacity>
            </View>

            <DateTimePicker
              value={tempDate}
              mode={mode === 'datetime' ? 'date' : mode}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(_event, selectedDate) => {
                if (selectedDate) {
                  setTempDate(selectedDate);
                }
              }}
              {...(minimumDate && { minimumDate })}
              {...(maximumDate && { maximumDate })}
              style={{ alignSelf: 'center' }}
            />

            <View className="flex-row space-x-3 mt-6">
              <TouchableOpacity
                onPress={handleCancel}
                className="flex-1 py-3 px-4 bg-gray-200 rounded-lg"
              >
                <Text className="text-center font-semibold text-gray-700">
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirm}
                className="flex-1 py-3 px-4 bg-blue-500 rounded-lg"
              >
                <Text className="text-center font-semibold text-white">
                  Confirmar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
