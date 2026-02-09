import React from 'react';
import { useNavigate } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null,
      errorId: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Generate unique error ID for logging/reference
    const errorId = `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    this.setState({
      error,
      errorInfo,
      errorId
    });

    // Log to console for development
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Optional: Send to error logging service
    // logErrorToService(error, errorInfo, errorId);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback 
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          errorId={this.state.errorId}
          resetError={() => this.setState({ hasError: false, error: null, errorInfo: null })}
        />
      );
    }

    return this.props.children;
  }
}

// Fallback component for error display
const ErrorFallback = ({ error, errorInfo, errorId, resetError }) => {
  const navigate = useNavigate();

  const handleReset = () => {
    resetError();
  };

  const handleGoHome = () => {
    resetError();
    navigate('/');
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        maxWidth: '500px',
        width: '100%'
      }}>
        {/* Error Message */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '300',
            margin: '0 0 12px 0',
            color: '#000'
          }}>
            Something went wrong
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#666',
            margin: '0 0 20px 0',
            lineHeight: '1.6'
          }}>
            An unexpected error occurred. Try again or go back home.
          </p>
        </div>

        {/* Error ID - Minimal */}
        <div style={{
          backgroundColor: '#f5f5f5',
          padding: '12px 16px',
          borderRadius: '4px',
          marginBottom: '24px',
          fontSize: '12px'
        }}>
          <div style={{ color: '#999', marginBottom: '6px' }}>Error ID</div>
          <code style={{
            fontSize: '11px',
            color: '#333',
            fontFamily: 'Courier, monospace',
            wordBreak: 'break-all'
          }}>
            {errorId}
          </code>
        </div>

        {/* Error Details - Dev Only */}
        {process.env.NODE_ENV === 'development' && (
          <div style={{
            backgroundColor: '#fafafa',
            border: '1px solid #e5e5e5',
            padding: '12px 16px',
            borderRadius: '4px',
            marginBottom: '24px',
            fontSize: '12px'
          }}>
            <div style={{ color: '#999', marginBottom: '8px', fontWeight: '500' }}>Debug Info</div>
            <pre style={{
              margin: '0',
              color: '#333',
              fontSize: '11px',
              overflow: 'auto',
              maxHeight: '200px',
              fontFamily: 'Courier, monospace',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
{`Message:\n${error?.toString()}\n\nStack:\n${errorInfo?.componentStack}`}
            </pre>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'center'
        }}>
          <button 
            onClick={handleReset}
            style={{
              padding: '10px 24px',
              fontSize: '14px',
              backgroundColor: '#000',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'opacity 0.2s'
            }}
            onMouseOver={(e) => e.target.style.opacity = '0.8'}
            onMouseOut={(e) => e.target.style.opacity = '1'}
          >
            Try Again
          </button>
          <button 
            onClick={handleGoHome}
            style={{
              padding: '10px 24px',
              fontSize: '14px',
              backgroundColor: '#f5f5f5',
              color: '#000',
              border: '1px solid #e5e5e5',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#efefef'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#f5f5f5'}
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorBoundary;
