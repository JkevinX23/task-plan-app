import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from 'axios';
import { API_CONFIG } from '@/constants';
import { StorageService } from '@/services/storage';

/**
 * Axios client configuration with interceptors for authentication
 * Handles automatic token injection and refresh
 */
class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (error?: unknown) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('baseURL', this.client.defaults.baseURL);

    this.setupInterceptors();
  }

  /**
   * Setup request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor - inject auth token
    this.client.interceptors.request.use(
      async config => {
        try {
          const accessToken = await StorageService.getAccessToken();
          console.log('🔑 Axios: Access token available:', !!accessToken);
          if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
            console.log('🔑 Axios: Authorization header set');
          } else {
            console.log('⚠️ Axios: No access token available');
          }
        } catch (error) {
          console.error('❌ Axios: Error getting access token:', error);
        }
        return config;
      },
      error => {
        console.error('❌ Axios: Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor - handle token refresh and extract data
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        // Only extract data from successful responses (2xx status codes)
        if (response.status >= 200 && response.status < 300) {
          // Extract data from backend response format { message, data }
          if (
            response.data &&
            typeof response.data === 'object' &&
            'data' in response.data
          ) {
            return { ...response, data: response.data.data };
          }
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & {
          _retry?: boolean;
        };

        // Handle 422 Validation Error - preserve validation errors structure
        if (error.response?.status === 422) {
          // Preserve the validation errors in the error object
          const validationError = new Error(
            (error.response.data as any)?.message ||
              'Erro de validação dos dados'
          ) as Error & { response: typeof error.response };
          validationError.response = error.response;
          return Promise.reject(validationError);
        }

        // Handle 401 Unauthorized
        if (error.response?.status === 401 && !originalRequest._retry) {
          // Don't try to refresh token for authentication endpoints
          // (login, register, refresh) as these don't require a valid token
          const url = originalRequest.url || '';
          const isAuthEndpoint =
            url.includes('/auth/login') ||
            url.includes('/auth/register') ||
            url.includes('/auth/refresh');

          if (isAuthEndpoint) {
            // For auth endpoints, just return the error as-is
            // This allows proper error handling for invalid credentials
            return Promise.reject(error);
          }

          if (this.isRefreshing) {
            // If already refreshing, queue the request
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then(() => {
              return this.client(originalRequest);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = await StorageService.getRefreshToken();
            if (!refreshToken) {
              // No refresh token available, user needs to login again
              await StorageService.clearAll();
              return Promise.reject(
                new Error('Sessão expirada. Por favor, faça login novamente.')
              );
            }

            // Attempt to refresh the token
            const response = await axios.post(
              `${API_CONFIG.BASE_URL}/auth/refresh`,
              { refreshToken },
              {
                headers: { 'Content-Type': 'application/json' },
                timeout: API_CONFIG.TIMEOUT,
              }
            );

            const { accessToken, refreshToken: newRefreshToken } =
              response.data.data;

            // Save new tokens
            await StorageService.saveTokens({
              accessToken,
              refreshToken: newRefreshToken,
            });

            // Update the original request with new token
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;

            // Process failed queue
            this.processQueue(null);

            // Retry the original request
            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed, clear tokens and redirect to login
            this.processQueue(refreshError);
            await StorageService.clearAll();

            // Return a user-friendly error message
            return Promise.reject(
              new Error('Sessão expirada. Por favor, faça login novamente.')
            );
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Process the queue of failed requests
   */
  private processQueue(error: unknown): void {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });

    this.failedQueue = [];
  }

  /**
   * Get the axios instance
   */
  getInstance(): AxiosInstance {
    return this.client;
  }

  /**
   * Make a GET request
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  /**
   * Make a POST request
   */
  async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  /**
   * Make a PUT request
   */
  async put<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  /**
   * Make a PATCH request
   */
  async patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  /**
   * Make a DELETE request
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  /**
   * Upload a file
   */
  async upload<T>(
    url: string,
    file: FormData,
    onProgress?: (progress: number) => void,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.post<T>(url, file, {
      ...config,
      headers: {
        ...config?.headers,
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: progressEvent => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(progress);
        }
      },
    });
    return response.data;
  }

  /**
   * Set base URL
   */
  setBaseURL(baseURL: string): void {
    this.client.defaults.baseURL = baseURL;
  }

  /**
   * Set default timeout
   */
  setTimeout(timeout: number): void {
    this.client.defaults.timeout = timeout;
  }

  /**
   * Set default headers
   */
  setDefaultHeaders(headers: Record<string, string>): void {
    this.client.defaults.headers = {
      ...this.client.defaults.headers,
      ...headers,
    };
  }

  /**
   * Clear all default headers
   */
  clearDefaultHeaders(): void {
    this.client.defaults.headers = {} as any;
  }

  /**
   * Get current base URL
   */
  getBaseURL(): string | undefined {
    return this.client.defaults.baseURL;
  }

  /**
   * Get current timeout
   */
  getTimeout(): number {
    return this.client.defaults.timeout || 0;
  }
}

// Create and export a singleton instance
export const apiClient = new ApiClient();

// Export the class for testing purposes
export { ApiClient };
