import { Component, type ReactNode } from 'react';
import { PageMessage } from './PageMessage';

type Props = { children: ReactNode };
type State = { failed: boolean };

// Catches a page that throws while rendering. The likeliest cause is a page whose code can't be downloaded:
// a deploy while the tab is open removes the old version's files. Reloading fetches the new ones, and the
// code in the editor survives because it's saved for the tab.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <PageMessage
        title="This page couldn't load"
        action={
          <button
            type="button"
            className="button button--quiet"
            onClick={() => window.location.reload()}
          >
            Reload the page
          </button>
        }
      >
        The app may have been updated since you opened it. Reloading gets the
        latest version, and keeps the code you've typed.
      </PageMessage>
    );
  }
}
