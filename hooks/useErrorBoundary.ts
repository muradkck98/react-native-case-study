import { useState, useCallback } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
}

export const useErrorBoundary = () => {
  const [errorState, setErrorState] = useState<ErrorBoundaryState>({
    hasError: false,
    error: null,
    errorInfo: null,
  });

  const captureError = useCallback((error: Error, errorInfo?: any) => {
    setErrorState({
      hasError: true,
      error,
      errorInfo,
    });

    // Log error to console for development
    console.error('Error captured by error boundary:', error);
    if (errorInfo) {
      console.error('Error info:', errorInfo);
    }

    // Here you could also send error to crash reporting service
    // crashlytics().recordError(error);
  }, []);

  const resetError = useCallback(() => {
    setErrorState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  }, []);

  const throwError = useCallback((error: Error) => {
    throw error;
  }, []);

  return {
    ...errorState,
    captureError,
    resetError,
    throwError,
  };
};
