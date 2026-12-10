import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './ui/Button';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected UI error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
          <div className="max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 text-center shadow-card">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#DC2626]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold text-[#0F172A]">Something went wrong</h2>
            <p className="mt-2 text-sm text-[#64748B]">{this.state.message}</p>
            <div className="mt-5">
              <Button onClick={() => window.location.assign('/')}>Return to Home</Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

