import React from 'react';

// Purpose: Global error boundary for capturing React rendering exceptions.
class ErrorHandler extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('BookNest rendering error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h1 className="brand" style={{ fontSize: '1.4rem' }}>
            Library Component Rendering Error
          </h1>
          <p style={{ color: 'var(--text-muted)', maxWidth: 420 }}>
            Something went wrong while rendering this part of the BookNest portal.
          </p>
          <button className="btn btn-primary" onClick={this.handleReload}>
            Reload Portal Workspace
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorHandler;
