import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { rememberReturnPath, takeReturnPath } from './storage';

export const SIGN_IN_URL = '/api/auth/google';

// Google sends everyone back to the home page, so remember where they were before leaving.
export function signIn(returnTo: string): void {
  rememberReturnPath(returnTo);
  window.location.assign(SIGN_IN_URL);
}

// Mounted once at the top of the app: after Google brings someone back, take them to where they were.
export function useReturnAfterSignIn(): void {
  const navigate = useNavigate();
  useEffect(() => {
    const path = takeReturnPath();
    if (path !== null && path !== window.location.pathname) {
      navigate(path, { replace: true });
    }
  }, [navigate]);
}
