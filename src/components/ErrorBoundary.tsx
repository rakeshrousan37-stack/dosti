import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F3EA] text-[#1D241E] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/15 p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-semibold text-[#1B3B2B]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#5A6058]">
              Please reload the page to continue using DOSTI – Friend Treat.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-medium hover:bg-[#26503B] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
