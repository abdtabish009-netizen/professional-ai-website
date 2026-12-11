import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class SeoErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred in the SEO Intelligence module.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SEO Intelligence ErrorBoundary:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-3xl mx-auto my-12 p-6 rounded-xl bg-white border border-red-200 text-[#102B3F]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1">
              <h2 className="font-display text-lg font-bold text-[#102B3F]">
                SEO Intelligence Workspace Error
              </h2>
              <p className="mt-2 text-sm text-[#516270]">
                A database permission check or unexpected dashboard state interrupted loading:
              </p>
              <pre className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tech text-red-800 overflow-x-auto whitespace-pre-wrap break-words">
                {this.state.message}
              </pre>
              <button
                type="button"
                onClick={this.handleReset}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reload SEO Workspace</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
