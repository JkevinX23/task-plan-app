import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Upload, File, Image, X, Paperclip } from 'lucide-react-native';
import { useAttachments } from '@/queries/useAttachments';

interface AttachmentUploadProps {
  taskId: string;
  onUploadComplete?: (attachment: any) => void;
  className?: string;
}

interface SelectedFile {
  uri: string;
  name: string;
  type: string;
  size: number;
}

export function AttachmentUpload({
  taskId,
  onUploadComplete,
  className = '',
}: AttachmentUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const { useUploadAttachment } = useAttachments();
  const uploadMutation = useUploadAttachment();

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de permissão para acessar sua galeria de fotos.'
      );
      return false;
    }
    return true;
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        setSelectedFiles(prev => [
          ...prev,
          {
            uri: file.uri,
            name: file.name || 'Documento',
            type: file.mimeType || 'application/octet-stream',
            size: file.size || 0,
          },
        ]);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Erro', 'Falha ao selecionar documento');
    }
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        const files = result.assets.map(asset => ({
          uri: asset.uri,
          name: asset.fileName || `image_${Date.now()}.jpg`,
          type: 'image/jpeg',
          size: asset.fileSize || 0,
        }));
        setSelectedFiles(prev => [...prev, ...files]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Erro', 'Falha ao selecionar imagem');
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of selectedFiles) {
        await uploadMutation.mutateAsync({
          taskId,
          file: {
            uri: file.uri,
            type: file.type,
            name: file.name,
          },
        });
      }

      setSelectedFiles([]);
      Alert.alert('Sucesso', 'Arquivos enviados com sucesso!');
      onUploadComplete?.(selectedFiles);
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Erro', 'Falha ao enviar arquivos');
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <Image size={20} className="text-blue-500" />;
    }
    return <File size={20} className="text-gray-500" />;
  };

  return (
    <View
      className={`bg-white border border-gray-300 rounded-lg p-4 ${className}`}
    >
      {/* Header */}
      <View className="flex-row items-center mb-4">
        <Paperclip size={20} className="text-gray-500 mr-2" />
        <Text className="text-sm font-medium text-gray-700">Anexos</Text>
      </View>

      {/* Action Buttons */}
      <View className="flex-row space-x-3 mb-4">
        <TouchableOpacity
          onPress={pickDocument}
          className="flex-1 bg-blue-500 rounded-lg p-3 flex-row items-center justify-center"
        >
          <File size={16} className="text-white mr-2" />
          <Text className="text-white font-semibold text-sm">Documento</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={pickImage}
          className="flex-1 bg-green-500 rounded-lg p-3 flex-row items-center justify-center"
        >
          <Image size={16} className="text-white mr-2" />
          <Text className="text-white font-semibold text-sm">Imagem</Text>
        </TouchableOpacity>
      </View>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <View className="mb-4">
          <Text className="text-xs text-gray-600 mb-2">
            Arquivos selecionados ({selectedFiles.length})
          </Text>
          <ScrollView className="max-h-32">
            {selectedFiles.map((file, index) => (
              <View
                key={index}
                className="flex-row items-center justify-between p-2 bg-gray-50 rounded-lg mb-2"
              >
                <View className="flex-row items-center flex-1">
                  {getFileIcon(file.type)}
                  <View className="ml-2 flex-1">
                    <Text
                      className="text-sm font-medium text-gray-900"
                      numberOfLines={1}
                    >
                      {file.name}
                    </Text>
                    <Text className="text-xs text-gray-500">
                      {formatFileSize(file.size)}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => removeFile(index)}
                  className="p-1"
                >
                  <X size={16} className="text-red-500" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Upload Button */}
      {selectedFiles.length > 0 && (
        <TouchableOpacity
          onPress={uploadFiles}
          disabled={isUploading || uploadMutation.isPending}
          className="bg-green-500 rounded-lg p-3 flex-row items-center justify-center"
        >
          {isUploading || uploadMutation.isPending ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <Upload size={16} className="text-white mr-2" />
              <Text className="text-white font-semibold">
                Enviar {selectedFiles.length} arquivo
                {selectedFiles.length > 1 ? 's' : ''}
              </Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {/* Tips */}
      <View className="mt-4 bg-blue-50 rounded-lg p-3">
        <Text className="text-xs text-blue-800 font-medium mb-1">
          💡 Dicas:
        </Text>
        <Text className="text-xs text-blue-700">
          • Máximo de 10MB por arquivo{'\n'}• Formatos suportados: imagens,
          PDFs, documentos{'\n'}• Você pode selecionar múltiplos arquivos
        </Text>
      </View>
    </View>
  );
}
