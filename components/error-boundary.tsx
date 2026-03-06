"use client";

import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-white">
          <div className="text-center">
            <h1 className="text-lg font-semibold text-n-text">Something went wrong</h1>
            <p className="mt-1 text-sm text-n-secondary">
              An unexpected error occurred. Your data is safe in local storage.
            </p>
            <button
              className="mt-4 rounded-md bg-n-text px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
              type="button"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
