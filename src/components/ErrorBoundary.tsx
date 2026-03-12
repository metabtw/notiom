import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
          <div className="max-w-lg w-full p-8 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-red-100 dark:border-red-900/30 text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
              !
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Bir Hata Oluştu</h1>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
              Uygulama çalışırken beklenmeyen bir sorunla karşılaştık. Lütfen sayfayı yenilemeyi deneyin.
            </p>
            <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-lg text-left overflow-auto max-h-40 mb-6">
              <code className="text-xs text-red-600 dark:text-red-400 break-words">
                {this.state.error?.message || 'Bilinmeyen hata'}
              </code>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors font-medium text-sm"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
