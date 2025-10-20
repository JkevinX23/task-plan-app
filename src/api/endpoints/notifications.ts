import { apiClient } from '@/api/client/axios';

export const notificationsApi = {
  async getPreferences() {
    return apiClient.get('/api/users/me/notification-preferences');
  },
  async updatePreferences(
    data: Partial<{
      emailReminders: boolean;
      pushReminders: boolean;
      weeklySummary: boolean;
      overdueAlerts: boolean;
    }>
  ) {
    return apiClient.put('/api/users/me/notification-preferences', data);
  },
  async registerPushToken(token: string, platform: 'ios' | 'android') {
    return apiClient.post('/api/users/me/push-token', { token, platform });
  },
  async removePushToken() {
    return apiClient.delete('/api/users/me/push-token');
  },
};
