import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import AnimatedView from './AnimatedView';

// Global declarations for React Native
declare global {
  function clearTimeout(id: number): void;
  function setTimeout(callback: () => void, delay: number): number;
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetOnPropsChange?: boolean;
  resetKeys?: Array<string | number>;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class ErrorBoundary extends Component<Props, State> {
  private resetTimeoutId: number | null = null;

  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Call the onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  override componentDidUpdate(prevProps: Props) {
    const { resetKeys, resetOnPropsChange } = this.props;
    const { hasError } = this.state;

    if (hasError && prevProps.resetKeys !== resetKeys) {
      if (resetOnPropsChange && resetKeys) {
        this.resetErrorBoundary();
      }
    }
  }

  override componentWillUnmount() {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
  }

  resetErrorBoundary = () => {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }

    this.setState({ hasError: false });
  };

  override render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <AnimatedView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 300 }}
          className="flex-1 bg-white"
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-1 items-center justify-center p-6">
              <AnimatedView
                from={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'timing', duration: 300, delay: 100 }}
                className="w-20 h-20 bg-red-100 rounded-full items-center justify-center mb-6"
              >
                <Text className="text-4xl">⚠️</Text>
              </AnimatedView>

              <AnimatedView
                from={{ opacity: 0, translateY: 20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 300, delay: 200 }}
                className="items-center mb-8"
              >
                <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
                  Oops! Algo deu errado
                </Text>
                <Text className="text-base text-gray-600 text-center leading-relaxed">
                  Ocorreu um erro inesperado. Tente novamente ou entre em
                  contato com o suporte.
                </Text>
              </AnimatedView>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <AnimatedView
                  from={{ opacity: 0, translateY: 20 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: 'timing', duration: 300, delay: 300 }}
                  className="w-full mb-6"
                >
                  <View className="bg-gray-100 rounded-lg p-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">
                      Detalhes do erro:
                    </Text>
                    <Text className="text-xs text-gray-600 font-mono">
                      {this.state.error.toString()}
                    </Text>
                    {this.state.errorInfo && (
                      <Text className="text-xs text-gray-600 font-mono mt-2">
                        {this.state.errorInfo.componentStack}
                      </Text>
                    )}
                  </View>
                </AnimatedView>
              )}

              <AnimatedView
                from={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', duration: 300, delay: 400 }}
                className="w-full"
              >
                <TouchableOpacity
                  onPress={this.resetErrorBoundary}
                  className="bg-blue-600 px-6 py-3 rounded-lg active:bg-blue-700"
                  activeOpacity={0.8}
                >
                  <Text className="text-white font-semibold text-base text-center">
                    Tentar Novamente
                  </Text>
                </TouchableOpacity>
              </AnimatedView>
            </View>
          </ScrollView>
        </AnimatedView>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
