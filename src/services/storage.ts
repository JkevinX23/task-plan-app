import SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { STORAGE_KEYS } from '@/constants';
import { AuthTokens } from '@/models/schemas';

/**
 * Service for secure storage operations using Expo SecureStore
 * Handles authentication tokens and sensitive data storage
 */
export class StorageService {
  /**
   * Check if SecureStore is available
   */
  private static isSecureStoreAvailable(): boolean {
    // SecureStore is not available on web
    if (Platform.OS === 'web') {
      return false;
    }
    return SecureStore && typeof SecureStore.getItemAsync === 'function';
  }

  /**
   * Fallback storage for web platform
   */
  private static getWebStorage(): Storage | null {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return window.localStorage;
    }
    return null;
  }
  /**
   * Save authentication tokens securely
   */
  static async saveTokens(tokens: AuthTokens): Promise<void> {
    try {
      await Promise.all([
        this.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken),
        this.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken),
      ]);
    } catch (error) {
      console.error('Error saving tokens:', error);
      throw new Error('Falha ao salvar tokens de autenticação');
    }
  }

  /**
   * Get access token from secure storage
   */
  static async getAccessToken(): Promise<string | null> {
    try {
      return await this.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  }

  /**
   * Get refresh token from secure storage
   */
  static async getRefreshToken(): Promise<string | null> {
    try {
      return await this.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }

  /**
   * Get both tokens from secure storage
   */
  static async getTokens(): Promise<AuthTokens | null> {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        this.getAccessToken(),
        this.getRefreshToken(),
      ]);

      if (!accessToken || !refreshToken) {
        return null;
      }

      return { accessToken, refreshToken };
    } catch (error) {
      console.error('Error getting tokens:', error);
      return null;
    }
  }

  /**
   * Clear all authentication tokens
   */
  static async clearTokens(): Promise<void> {
    try {
      await Promise.all([
        this.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
        this.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
      ]);
    } catch (error) {
      console.error('Error clearing tokens:', error);
      throw new Error('Falha ao limpar tokens de autenticação');
    }
  }

  /**
   * Save user data securely
   */
  static async saveUserData(userData: string): Promise<void> {
    try {
      await this.setItem(STORAGE_KEYS.USER_DATA, userData);
    } catch (error) {
      console.error('Error saving user data:', error);
      throw new Error('Falha ao salvar dados do usuário');
    }
  }

  /**
   * Get user data from secure storage
   */
  static async getUserData(): Promise<string | null> {
    try {
      return await this.getItem(STORAGE_KEYS.USER_DATA);
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  /**
   * Clear user data
   */
  static async clearUserData(): Promise<void> {
    try {
      await this.removeItem(STORAGE_KEYS.USER_DATA);
    } catch (error) {
      console.error('Error clearing user data:', error);
      throw new Error('Falha ao limpar dados do usuário');
    }
  }

  /**
   * Save house data securely
   */
  static async saveHouseData(houseData: string): Promise<void> {
    try {
      await this.setItem(STORAGE_KEYS.HOUSE_DATA, houseData);
    } catch (error) {
      console.error('Error saving house data:', error);
      throw new Error('Falha ao salvar dados da casa');
    }
  }

  /**
   * Get house data from secure storage
   */
  static async getHouseData(): Promise<string | null> {
    try {
      return await this.getItem(STORAGE_KEYS.HOUSE_DATA);
    } catch (error) {
      console.error('Error getting house data:', error);
      return null;
    }
  }

  /**
   * Clear house data
   */
  static async clearHouseData(): Promise<void> {
    try {
      await this.removeItem(STORAGE_KEYS.HOUSE_DATA);
    } catch (error) {
      console.error('Error clearing house data:', error);
      throw new Error('Falha ao limpar dados da casa');
    }
  }

  /**
   * Save notification token
   */
  static async saveNotificationToken(token: string): Promise<void> {
    try {
      await this.setItem(STORAGE_KEYS.NOTIFICATION_TOKEN, token);
    } catch (error) {
      console.error('Error saving notification token:', error);
      throw new Error('Falha ao salvar token de notificação');
    }
  }

  /**
   * Get notification token
   */
  static async getNotificationToken(): Promise<string | null> {
    try {
      return await this.getItem(STORAGE_KEYS.NOTIFICATION_TOKEN);
    } catch (error) {
      console.error('Error getting notification token:', error);
      return null;
    }
  }

  /**
   * Clear notification token
   */
  static async clearNotificationToken(): Promise<void> {
    try {
      await this.removeItem(STORAGE_KEYS.NOTIFICATION_TOKEN);
    } catch (error) {
      console.error('Error clearing notification token:', error);
      throw new Error('Falha ao limpar token de notificação');
    }
  }

  /**
   * Save onboarding completion status
   */
  static async setOnboardingCompleted(): Promise<void> {
    try {
      await this.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
    } catch (error) {
      console.error('Error saving onboarding status:', error);
      throw new Error('Falha ao salvar status do onboarding');
    }
  }

  /**
   * Check if onboarding is completed
   */
  static async isOnboardingCompleted(): Promise<boolean> {
    try {
      const completed = await this.getItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
      return completed === 'true';
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  }

  /**
   * Save theme preference
   */
  static async saveThemePreference(theme: string): Promise<void> {
    try {
      await this.setItem(STORAGE_KEYS.THEME_PREFERENCE, theme);
    } catch (error) {
      console.error('Error saving theme preference:', error);
      throw new Error('Falha ao salvar preferência de tema');
    }
  }

  /**
   * Get theme preference
   */
  static async getThemePreference(): Promise<string | null> {
    try {
      return await this.getItem(STORAGE_KEYS.THEME_PREFERENCE);
    } catch (error) {
      console.error('Error getting theme preference:', error);
      return null;
    }
  }

  /**
   * Clear all stored data (logout)
   */
  static async clearAll(): Promise<void> {
    try {
      await Promise.all([
        this.clearTokens(),
        this.clearUserData(),
        this.clearHouseData(),
        this.clearNotificationToken(),
        this.removeItem(STORAGE_KEYS.ONBOARDING_COMPLETED),
        this.removeItem(STORAGE_KEYS.THEME_PREFERENCE),
      ]);
    } catch (error) {
      console.error('Error clearing all data:', error);
      throw new Error('Falha ao limpar todos os dados');
    }
  }

  /**
   * Check if user is authenticated (has valid tokens)
   */
  static async isAuthenticated(): Promise<boolean> {
    try {
      const tokens = await this.getTokens();
      return tokens !== null;
    } catch (error) {
      console.error('Error checking authentication status:', error);
      return false;
    }
  }

  /**
   * Generic method to get any item from secure storage
   */
  static async getItem(key: string): Promise<string | null> {
    try {
      if (this.isSecureStoreAvailable()) {
        return await SecureStore.getItemAsync(key);
      } else if (Platform.OS === 'web') {
        const webStorage = this.getWebStorage();
        if (webStorage) {
          return webStorage.getItem(key);
        }
      }
      // Fallback to AsyncStorage for development (Expo Go)
      console.warn('SecureStore not available, using AsyncStorage fallback');
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`Error getting item ${key}:`, error);
      return null;
    }
  }

  /**
   * Generic method to set any item in secure storage
   */
  static async setItem(key: string, value: string): Promise<void> {
    try {
      if (this.isSecureStoreAvailable()) {
        await SecureStore.setItemAsync(key, value);
      } else if (Platform.OS === 'web') {
        const webStorage = this.getWebStorage();
        if (webStorage) {
          webStorage.setItem(key, value);
          return;
        }
      } else {
        // Fallback to AsyncStorage for development (Expo Go)
        console.warn('SecureStore not available, using AsyncStorage fallback');
        await AsyncStorage.setItem(key, value);
      }
    } catch (error) {
      console.error(`Error setting item ${key}:`, error);
      throw new Error(`Falha ao salvar ${key}`);
    }
  }

  /**
   * Generic method to remove any item from secure storage
   */
  static async removeItem(key: string): Promise<void> {
    try {
      if (this.isSecureStoreAvailable()) {
        await SecureStore.deleteItemAsync(key);
      } else if (Platform.OS === 'web') {
        const webStorage = this.getWebStorage();
        if (webStorage) {
          webStorage.removeItem(key);
          return;
        }
      } else {
        // Fallback to AsyncStorage for development (Expo Go)
        console.warn('SecureStore not available, using AsyncStorage fallback');
        await AsyncStorage.removeItem(key);
      }
    } catch (error) {
      console.error(`Error removing item ${key}:`, error);
      throw new Error(`Falha ao remover ${key}`);
    }
  }
}
