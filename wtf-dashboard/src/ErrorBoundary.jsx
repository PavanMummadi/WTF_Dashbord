import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#f4f6f8] text-gray-700 gap-3 px-4 text-center">
          <p className="font-semibold">Something went wrong.</p>
          <pre className="text-xs text-left bg-white border border-gray-200 rounded-lg p-3 max-w-xl overflow-auto whitespace-pre-wrap">
            {this.state.error.message}
            {"\n"}
            {this.state.error.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="btn-3d btn-3d-primary text-sm px-4 py-2.5"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
