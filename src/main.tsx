import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { installSameWindowLinkInterceptor } from './utils/sameWindowModal';

installSameWindowLinkInterceptor({
  brandLabel: 'Sobha Realty · Document Viewer',
  accentColor: '#C5A059',
  headerBg: '#0D1626',
});

// Unregister any stale service workers from earlier apps on the same localhost port
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  });
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: 'sans-serif', background: '#0D1626', color: '#fff', minHeight: '100vh' }}>
          <h2 style={{ color: '#C5A059' }}>Sobha Realty SOS — Recovery Notice</h2>
          <pre style={{ background: '#16233B', padding: 16, borderRadius: 8, overflow: 'auto', fontSize: 12 }}>
            {this.state.error.message}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: 12, padding: '8px 16px', background: '#C5A059', color: '#0D1626', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
