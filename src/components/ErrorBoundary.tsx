import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Terjadi gangguan sementara pada sinkronisasi data.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed.error && parsed.error.toLowerCase().includes('permission')) {
          friendly = 'Akses cloud ditolak untuk sesi ini. Silakan periksa PIN atau login akun admin Google Anda.';
        }
      } catch {
        // non-JSON message
      }

      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full rounded-2xl bg-[#F4EAE1] dark:bg-[#211013] border border-[#DAC2B3] dark:border-[#461D22] p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#7C2D36]/15 text-[#7C2D36] dark:text-[#D9B282] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#2A1215] dark:text-[#FAF4EE]">
              Sinkronisasi Memerlukan Perhatian
            </h2>
            <p className="text-xs text-[#6B4649] dark:text-[#DECBC0] leading-relaxed">
              {friendly}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4D1B20] text-white text-xs font-semibold hover:bg-[#65242B] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
