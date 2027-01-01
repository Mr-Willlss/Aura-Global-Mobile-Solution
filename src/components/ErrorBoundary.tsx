import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // Error handled gracefully for end users.
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] p-6 text-[#0F172A]">
          <div className="aura-surface max-w-md rounded-xl p-8 text-center">
            <h1 className="font-serif text-xl font-semibold text-[#0F172A]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              We ran into a temporary hiccup loading this view. Please refresh the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="aura-btn-primary mt-5 min-h-[42px] rounded-md px-6 text-sm font-medium cursor-pointer"
            >
              Refresh page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
