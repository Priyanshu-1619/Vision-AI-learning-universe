import React from 'react';
import { AlertTriangle, ArrowLeft, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import './LabErrorBoundary.css';

/**
 * LabErrorBoundary
 * Catches runtime exceptions in laboratory modules and displays a student-friendly
 * error fallback card with recovery actions rather than an empty blank screen.
 */
export default class LabErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('[LabErrorBoundary] Caught component error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleBack = () => {
    if (this.props.onBack) {
      this.props.onBack();
    } else {
      const domain = this.props.domain || 'data-science';
      window.location.href = `/laboratory/${domain}`;
    }
  };

  render() {
    if (this.state.hasError) {
      const errorMsg = this.state.error?.message || String(this.state.error || 'Unknown rendering error');

      return (
        <div className="lab-error-boundary-card">
          <div className="lab-error-badge">
            <AlertTriangle size={18} className="text-amber" />
            <span>Laboratory Module Notice</span>
          </div>

          <h3 className="lab-error-title">Experiment Encountered an Error</h3>
          <p className="lab-error-subtitle">
            An unexpected error occurred while mounting or computing this interactive experiment.
            Your progress and saved data are intact.
          </p>

          <div className="lab-error-actions">
            <button
              type="button"
              className="btn-lab-error btn-lab-error--primary"
              onClick={this.handleBack}
            >
              <ArrowLeft size={15} />
              <span>Back to Laboratory</span>
            </button>

            <button
              type="button"
              className="btn-lab-error btn-lab-error--secondary"
              onClick={this.handleReset}
            >
              <RotateCcw size={15} />
              <span>Retry Experiment</span>
            </button>

            <button
              type="button"
              className="btn-lab-error btn-lab-error--ghost"
              onClick={() => this.setState((prev) => ({ showDetails: !prev.showDetails }))}
            >
              <span>{this.state.showDetails ? 'Hide Details' : 'Show Error Details'}</span>
              {this.state.showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {this.state.showDetails && (
            <div className="lab-error-details-box">
              <div className="lab-error-msg-label">Error Summary:</div>
              <pre className="lab-error-code">{errorMsg}</pre>
              {this.state.errorInfo?.componentStack && (
                <>
                  <div className="lab-error-msg-label">Component Stack:</div>
                  <pre className="lab-error-code lab-error-code--stack">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </>
              )}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
