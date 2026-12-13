import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ivory px-4 text-center">
          <div className="max-w-md rounded-md border border-sand bg-white p-8 shadow-soft">
            <AlertTriangle className="mx-auto h-9 w-9 text-terracotta" strokeWidth={1.6} />
            <h1 className="mt-4 font-display text-2xl font-bold text-earth-deep">
              कुछ त्रुटि हुई · Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-earth-muted">
              कृपया पृष्ठ को पुनः लोड करें। Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded bg-earth px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-earth-deep cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
