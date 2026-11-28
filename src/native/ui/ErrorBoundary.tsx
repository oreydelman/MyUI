import { Component, type ErrorInfo, type ReactNode } from 'react';

import { ErrorFallback } from './ErrorFallback';

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Replaces the default full-screen page. `reset` re-renders the children. */
  fallback?: (props: { error: unknown; reset: () => void }) => ReactNode;
  /** Report the crash to your logging service here. */
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: unknown;
}

/**
 * Catches render errors. Place it inside the theme provider so the fallback is themed.
 *
 * @example
 * <ErrorBoundary onError={reportError}><App /></ErrorBoundary>
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (this.props.onError) {
      this.props.onError(error, info);
    } else {
      console.error('ErrorBoundary caught an error:', error, info);
    }
  }

  reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return this.props.fallback ? (
      this.props.fallback({ error: this.state.error, reset: this.reset })
    ) : (
      <ErrorFallback onReload={this.reset} />
    );
  }
}
