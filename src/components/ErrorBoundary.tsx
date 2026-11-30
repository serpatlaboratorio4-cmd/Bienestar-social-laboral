import React from 'react';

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
    let readable = error.message || 'Ocurrió un error inesperado.';
    try {
      const parsed = JSON.parse(readable) as { error?: string; operationType?: string };
      if (parsed.error) {
        readable = `Error de permisos o datos (${parsed.operationType || 'operación'}): ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F9FC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DCE7F0] rounded-2xl p-8 shadow-sm">
            <p className="text-xs font-medium text-[#8C6D46] tracking-wide">
              SerPAT · Bienestar Social Laboral
            </p>
            <h2 className="mt-2 text-xl font-bold text-[#0B436E]">
              Se detuvo una operación en la plataforma
            </h2>
            <p className="mt-3 text-sm text-[#52677A] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-sm font-medium hover:bg-[#1A659E] transition-colors"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
