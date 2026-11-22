import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import './LandingStudioErrorBoundary.css';

/**
 * LandingStudioErrorBoundary
 * Protects the landing page visual studio stage so that any runtime exception
 * in an interactive algorithm demo shows a graceful inline recovery card
 * rather than unmounting or black-screening the page.
 */
export default class LandingStudioErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[LandingStudioErrorBoundary] Stage caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="landing-stage-error-card" role="alert">
          <div className="landing-stage-error-icon">
            <AlertTriangle size={24} className="text-amber" />
          </div>
          <div className="landing-stage-error-content">
            <h4 className="landing-stage-error-title">Interactive Stage Interrupted</h4>
            <p className="landing-stage-error-desc">
              An unexpected parameter state occurred in this visual preview. Click below to safely reset the algorithm stage to its default baseline.
            </p>
            {this.state.error && (
              <code className="landing-stage-error-message">
                {this.state.error.message || String(this.state.error)}
              </code>
            )}
            <button
              type="button"
              className="landing-stage-error-btn"
              onClick={this.handleReset}
            >
              <RefreshCw size={14} />
              <span>Reset Algorithm Stage</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
