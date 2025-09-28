import React, { Component, ReactNode } from 'react';
import { View, Text } from 'react-native';

import { ErrorMessage } from './ui/ErrorMessage';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Here you could log to a crash reporting service
    // crashlytics().recordError(error);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View className="flex-1 bg-white">
          <ErrorMessage
            title="Something went wrong"
            message={
              this.state.error?.message ||
              'An unexpected error occurred. Please try restarting the app.'
            }
            onRetry={this.handleRetry}
            retryText="Try Again"
            variant="default"
          />
        </View>
      );
    }

    return this.props.children;
  }
}
