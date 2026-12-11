import { Component, type ErrorInfo, type ReactNode } from 'react';
import { logger } from '../infrastructure/logger';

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
      errorName: error instanceof Error ? error.name : typeof error,
      hasComponentStack: info.componentStack !== null && info.componentStack !== undefined,
    });
  }

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="erro-geral" role="alert">
        <p>Algo deu errado ao abrir esta página.</p>
        <button
          type="button"
          className="btn btn-primario"
          onClick={() => {
            window.location.reload();
          }}
        >
          Tentar de novo
        </button>
      </div>
    );
  }
}
