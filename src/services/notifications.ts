import { Platform } from 'react-native';
import { StorageService } from './storage';

// Import notifications only if available (not in Expo Go)
let Notifications: any = null;
let Device: any = null;
let notificationsApi: any = null;

// Função para verificar se estamos no Expo Go
const isRunningInExpoGo = (): boolean => {
  try {
    const Constants = require('expo-constants');
    return Constants.default?.executionEnvironment === 'storeClient';
  } catch {
    // Se não conseguir verificar, assume que não é Expo Go
    return false;
  }
};

// Função para verificar se os módulos de notificação estão disponíveis
const checkNotificationModules = (): boolean => {
  try {
    // Primeiro verifica se estamos no Expo Go
    if (isRunningInExpoGo()) {
      return false;
    }

    // Tenta resolver os módulos sem importá-los
    require.resolve('expo-notifications');
    require.resolve('expo-device');
    return true;
  } catch {
    return false;
  }
};

// Tentar importar módulos de notificação apenas se estiverem disponíveis
if (checkNotificationModules()) {
  try {
    Notifications = require('expo-notifications');
    Device = require('expo-device');

    // Tentar carregar o módulo da API
    try {
      const apiModule = require('@/api/endpoints/notifications');
      notificationsApi = apiModule.notificationsApi;
    } catch (apiError) {
      console.warn('Notifications API module not available:', apiError);
    }

    // Configurar comportamento das notificações
    if (Notifications) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });
    }
  } catch (error) {
    console.warn('Failed to initialize notifications:', error);
  }
} else {
  console.warn(
    'Notifications not available. This is expected in Expo Go. Use a development build for full notification support.'
  );
}

export interface NotificationData {
  taskId?: string;
  houseId?: string;
  type: 'task_assigned' | 'task_completed' | 'task_due' | 'house_invite';
  title: string;
  body: string;
}

class NotificationService {
  private pushToken: string | null = null;

  /**
   * Solicita permissões de notificação
   */
  async requestPermissions(): Promise<boolean> {
    if (isRunningInExpoGo()) {
      console.warn(
        'Notifications not available in Expo Go - use a development build for full functionality'
      );
      return false;
    }

    if (!Notifications || !Device) {
      console.warn('Notifications module not available');
      return false;
    }

    try {
      if (!Device.isDevice) {
        console.warn('Push notifications só funcionam em dispositivos físicos');
        return false;
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('Permissão de notificação negada');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao solicitar permissões de notificação:', error);
      return false;
    }
  }

  /**
   * Registra o dispositivo para receber notificações push
   */
  async registerForPushNotifications(): Promise<string | null> {
    if (isRunningInExpoGo()) {
      console.warn(
        'Push notifications not available in Expo Go - use a development build for full functionality'
      );
      return null;
    }

    if (!Notifications) {
      console.warn('Notifications module not available');
      return null;
    }

    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return null;
      }

      // Obter token do Expo
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
      });

      this.pushToken = token.data;

      // Salvar token no storage local
      if (this.pushToken) {
        await StorageService.setItem('pushToken', this.pushToken);
        // Enviar token para o backend
        await this.sendTokenToBackend(this.pushToken);
      }

      return this.pushToken;
    } catch (error) {
      console.error('Erro ao registrar push token:', error);
      return null;
    }
  }

  /**
   * Envia o push token para o backend
   */
  private async sendTokenToBackend(token: string): Promise<void> {
    if (!notificationsApi) {
      return;
    }

    try {
      await notificationsApi.registerPushToken(
        token,
        Platform.OS as 'ios' | 'android'
      );
    } catch (error) {
      console.error('Erro ao enviar token para backend:', error);
    }
  }

  /**
   * Configura listeners para notificações
   */
  setupNotificationListeners() {
    if (isRunningInExpoGo()) {
      console.warn(
        'Notification listeners not available in Expo Go - use a development build for full functionality'
      );
      return;
    }

    if (!Notifications) {
      console.warn('Notifications module not available');
      return;
    }

    // Listener para notificações recebidas quando app está em foreground
    Notifications.addNotificationReceivedListener(
      this.handleNotificationReceived
    );

    // Listener para quando usuário toca na notificação
    Notifications.addNotificationResponseReceivedListener(
      this.handleNotificationResponse
    );
  }

  /**
   * Handler para notificações recebidas
   */
  private handleNotificationReceived = (notification: any) => {
    const data = notification.request.content.data as NotificationData;
    console.log('Notificação recebida:', data);

    // Aqui você pode implementar lógica específica baseada no tipo de notificação
    switch (data.type) {
      case 'task_assigned':
        // Atualizar lista de tarefas
        break;
      case 'task_completed':
        // Atualizar estatísticas
        break;
      case 'task_due':
        // Mostrar alerta de tarefa vencida
        break;
      case 'house_invite':
        // Atualizar lista de casas
        break;
    }
  };

  /**
   * Handler para quando usuário toca na notificação
   */
  private handleNotificationResponse = (response: any) => {
    const data = response.notification.request.content.data as NotificationData;
    console.log('Usuário tocou na notificação:', data);

    // Navegar para a tela apropriada baseada no tipo de notificação
    if (data.taskId) {
      // Navegar para detalhes da tarefa
      this.navigateToTask(data.taskId);
    } else if (data.houseId) {
      // Navegar para casa
      this.navigateToHouse(data.houseId);
    }
  };

  /**
   * Navega para detalhes da tarefa
   */
  private navigateToTask(taskId: string) {
    import('expo-router').then(({ router }) => {
      router.push(`/tasks/${taskId}`);
    });
  }

  /**
   * Navega para casa
   */
  private navigateToHouse() {
    import('expo-router').then(({ router }) => {
      router.push('/house');
    });
  }

  /**
   * Envia notificação local
   */
  async scheduleLocalNotification(
    title: string,
    body: string,
    data?: any,
    trigger?: any
  ) {
    if (isRunningInExpoGo()) {
      console.warn(
        'Local notifications not available in Expo Go - use a development build for full functionality'
      );
      return;
    }

    if (!Notifications) {
      console.warn('Notifications module not available');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger: trigger || null,
      });
    } catch (error) {
      console.error('Erro ao agendar notificação local:', error);
    }
  }

  /**
   * Cancela todas as notificações agendadas
   */
  async cancelAllNotifications() {
    if (isRunningInExpoGo()) {
      console.warn(
        'Cannot cancel notifications in Expo Go - use a development build for full functionality'
      );
      return;
    }

    if (!Notifications) {
      return;
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Erro ao cancelar notificações:', error);
    }
  }

  /**
   * Obtém o token atual
   */
  getCurrentToken(): string | null {
    return this.pushToken;
  }

  /**
   * Verifica se as permissões estão concedidas
   */
  async hasPermission(): Promise<boolean> {
    if (isRunningInExpoGo()) {
      return false;
    }

    if (!Notifications) {
      return false;
    }

    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  }

  /**
   * Verifica se estamos no Expo Go
   */
  isRunningInExpoGo(): boolean {
    return isRunningInExpoGo();
  }
}

// Instância singleton
export const notificationService = new NotificationService();
