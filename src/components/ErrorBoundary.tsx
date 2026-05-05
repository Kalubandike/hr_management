import React from "react";
import { Button } from "primereact/button";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  /** Optional fallback renderer. Receives the caught error + a reset callback. */
  fallback?: (error: Error, reset: () => void) => React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Global error boundary. Wrap any subtree that may throw during render.
 * Mirrors the design system (PrimeReact Button + tokens).
 */
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Keep a single console.error entry; external monitoring (Sentry) will
    // consume this in a follow-up PR.
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): React.ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    if (this.props.fallback) return this.props.fallback(error, this.reset);

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <h1 className="text-6xl font-bold text-destructive/60">500</h1>
          <h2 className="text-2xl font-semibold text-foreground mt-4 mb-2">
            Une erreur est survenue
          </h2>
          <p className="text-muted-foreground mb-4">
            Un imprévu nous empêche d'afficher cette section.
          </p>
          <pre className="text-xs text-destructive/80 bg-muted/50 border border-border rounded p-3 mb-6 text-left whitespace-pre-wrap break-words max-h-40 overflow-auto">
            {error.message}
          </pre>
          <div className="flex gap-3 justify-center">
            <Button
              label="Réessayer"
              icon="pi pi-refresh"
              onClick={this.reset}
              className="p-button-primary"
            />
            <Button
              label="Recharger la page"
              icon="pi pi-replay"
              onClick={() => window.location.reload()}
              className="p-button-outlined"
            />
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
