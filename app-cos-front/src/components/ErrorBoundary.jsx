import { Component } from "react";
import EmptyState from "./EmptyState";
import Button from "./Button";

/**
 * ErrorBoundary — catches render errors in its subtree.
 * Pass `resetKey` (e.g. a route key) to clear the error on navigation.
 *
 * A boundary renders what is inside it rather than an element of its own, so
 * `hidden` hides the fallback it draws when something throws — there is no
 * markup of its own to take off the screen while the subtree renders fine.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    const { children, title = "Something went wrong", hidden = false } = this.props;

    if (!error) return children;

    return (
      <EmptyState
        hidden={hidden}
        title={title}
        description={error.message || "An unexpected error occurred."}
        action={
          this.props.onReset ? (
            <Button label="Try again" variant="primary" onClick={this.handleReset} />
          ) : null
        }
      />
    );
  }
}

export default ErrorBoundary;
