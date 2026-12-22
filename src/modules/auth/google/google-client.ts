// Interfaces vanish at runtime, so Nest needs a real value as the injection key, like CODE_RUNNER.
export const GOOGLE_CLIENT = Symbol('GOOGLE_CLIENT');

// The person, in the shape our users table stores.
export type GoogleProfile = {
  googleSub: string;
  email: string;
  name: string | null;
};

// Everything the login flow needs from Google. The e2e tests swap in a fake with
// overrideProvider(GOOGLE_CLIENT), so they never need a real Google account.
export interface GoogleClient {
  // Google's sign-in page for one login. Google sends `state` back to our callback unchanged.
  signInUrl(state: string): string;

  // Swaps the one-time code from the callback for the person's details, server to server.
  // undefined means Google refused the code: already used, expired, or not issued to us.
  exchangeCode(code: string): Promise<GoogleProfile | undefined>;
}
