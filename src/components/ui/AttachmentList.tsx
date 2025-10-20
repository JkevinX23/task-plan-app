import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Download, Trash2, File, Image, Calendar } from 'lucide-react-native';
import { useAttachments } from '@/queries/useAttachments';
import type { TaskAttachment } from '@/models/schemas';

interface AttachmentListProps {
  taskId: string;
  onDelete?: (attachmentId: string) => void;
  className?: string;
}

export function AttachmentList({
  taskId,
  onDelete,
  className = '',
}: AttachmentListProps) {
  const [downloadingIds, setDownloadingIds] = useState<Set<string>>(new Set());

  const { useTaskAttachments, useDeleteAttachment } = useAttachments();
  const { data: attachments, isLoading } = useTaskAttachments(taskId);
  const deleteMutation = useDeleteAttachment();

  const handleDownload = async (attachment: TaskAttachment) => {
    setDownloadingIds(prev => new Set(prev).add(attachment.id));

    try {
      // Get download URL
      const { useAttachmentUrl } = useAttachments();
      const urlQuery = useAttachmentUrl(attachment.id);

      if (urlQuery.data?.url) {
        const supported = await Linking.canOpenURL(urlQuery.data.url);
        if (supported) {
          await Linking.openURL(urlQuery.data.url);
        } else {
          Alert.alert('Erro', 'Não é possível abrir este arquivo');
        }
      } else {
        Alert.alert('Erro', 'URL de download não disponível');
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Erro', 'Falha ao baixar arquivo');
    } finally {
      setDownloadingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(attachment.id);
        return newSet;
      });
    }
  };

  const handleDelete = (attachment: TaskAttachment) => {
    Alert.alert(
      'Excluir anexo',
      `Tem certeza que deseja excluir "${attachment.filename}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(attachment.id);
              onDelete?.(attachment.id);
            } catch (error) {
              console.error('Delete attachment error:', error);
              Alert.alert('Erro', 'Falha ao excluir anexo');
            }
          },
        },
      ]
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFileIcon = (mimetype: string) => {
    if (mimetype.startsWith('image/')) {
      return <Image size={20} className="text-blue-500" />;
    }
    return <File size={20} className="text-gray-500" />;
  };

  const getFileTypeColor = (mimetype: string) => {
    if (mimetype.startsWith('image/')) return 'text-blue-600';
    if (mimetype.includes('pdf')) return 'text-red-600';
    if (mimetype.includes('word') || mimetype.includes('document'))
      return 'text-blue-600';
    if (mimetype.includes('excel') || mimetype.includes('spreadsheet'))
      return 'text-green-600';
    return 'text-gray-600';
  };

  if (isLoading) {
    return (
      <View
        className={`bg-white border border-gray-300 rounded-lg p-4 ${className}`}
      >
        <View className="flex-row items-center justify-center py-4">
          <ActivityIndicator size="small" color="#3B82F6" />
          <Text className="text-gray-600 ml-2">Carregando anexos...</Text>
        </View>
      </View>
    );
  }

  if (!attachments || attachments.length === 0) {
    return (
      <View
        className={`bg-white border border-gray-300 rounded-lg p-4 ${className}`}
      >
        <View className="flex-row items-center">
          <File size={20} className="text-gray-400 mr-2" />
          <Text className="text-gray-500 text-sm">Nenhum anexo encontrado</Text>
        </View>
      </View>
    );
  }

  return (
    <View
      className={`bg-white border border-gray-300 rounded-lg p-4 ${className}`}
    >
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <File size={20} className="text-gray-500 mr-2" />
          <Text className="text-sm font-medium text-gray-700">
            Anexos ({attachments.length})
          </Text>
        </View>
      </View>

      <View className="space-y-3">
        {attachments.map(attachment => (
          <View
            key={attachment.id}
            className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <View className="flex-row items-center flex-1">
              {getFileIcon(attachment.mimetype)}
              <View className="ml-3 flex-1">
                <Text
                  className="text-sm font-medium text-gray-900"
                  numberOfLines={1}
                >
                  {attachment.filename}
                </Text>
                <View className="flex-row items-center mt-1">
                  <Text
                    className={`text-xs ${getFileTypeColor(attachment.mimetype)}`}
                  >
                    {attachment.mimetype?.split('/')[1]?.toUpperCase() ||
                      'FILE'}
                  </Text>
                  <Text className="text-xs text-gray-500 mx-2">•</Text>
                  <Text className="text-xs text-gray-500">
                    {formatFileSize(attachment.size)}
                  </Text>
                  <Text className="text-xs text-gray-500 mx-2">•</Text>
                  <Calendar size={12} className="text-gray-400 mr-1" />
                  <Text className="text-xs text-gray-500">
                    {formatDate(attachment.createdAt)}
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-center space-x-2">
              <TouchableOpacity
                onPress={() => handleDownload(attachment)}
                disabled={downloadingIds.has(attachment.id)}
                className="p-2"
              >
                {downloadingIds.has(attachment.id) ? (
                  <ActivityIndicator size="small" color="#3B82F6" />
                ) : (
                  <Download size={16} className="text-blue-500" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleDelete(attachment)}
                disabled={deleteMutation.isPending}
                className="p-2"
              >
                <Trash2 size={16} className="text-red-500" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
