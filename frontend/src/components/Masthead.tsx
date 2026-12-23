import { Link, useLocation } from 'react-router';
import { useMe, useSignOut } from '../api/queries';
import { SIGN_IN_URL, signIn } from '../lib/sign-in';

export function Masthead() {
  const me = useMe();
  const signOut = useSignOut();
  const location = useLocation();

  return (
    <header className="masthead">
      {/* Written "DSA Curated" so screen readers say the word; CSS sets it in capitals. */}
      <Link to="/" className="wordmark">
        DSA <span className="wordmark-accent">Curated</span>
      </Link>

      {/* Empty until we know, so a signed-in person never sees "Sign in" flash past. */}
      <div className="account">
        {me.isPending ? null : me.data ? (
          <>
            <span className="account-name">
              {me.data.name ?? me.data.email}
            </span>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => signOut.mutate()}
              disabled={signOut.isPending}
            >
              Sign out
            </button>
          </>
        ) : (
          <a
            href={SIGN_IN_URL}
            className="button button--quiet"
            onClick={(event) => {
              event.preventDefault();
              signIn(location.pathname + location.search);
            }}
          >
            Sign in with Google
          </a>
        )}
      </div>
    </header>
  );
}
