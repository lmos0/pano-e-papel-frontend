import { Component, type ErrorInfo, type ReactNode } from 'react';
import { logger } from '../../infrastructure/logger';
import { errorName } from '../errorReporting';
import { ErrorFallback } from '../ErrorFallback';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    logger.error('render_failed', {
      errorName: errorName(error),
      hasComponentStack: info.componentStack !== null && info.componentStack !== undefined,
    });
  }

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return <ErrorFallback />;
  }
}
