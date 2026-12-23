import { describe, expect, it } from 'vitest';
import { pickLanguage, startingCode } from './editor-code';
import { isSafeReturnPath } from './storage';

describe('startingCode', () => {
  const accepted = [{ language: 'python' as const, code: 'my solution' }];

  it('opens on the accepted code for a language the person solved', () => {
    expect(startingCode('python', 'starter', accepted)).toBe('my solution');
  });

  it('opens on the starter code for a language they have not solved', () => {
    expect(startingCode('javascript', 'starter', accepted)).toBe('starter');
  });
});

describe('pickLanguage', () => {
  it('takes the first choice the problem offers', () => {
    expect(pickLanguage(['javascript', 'python'], 'python', 'javascript')).toBe(
      'python',
    );
  });

  it('skips choices the problem does not offer, and missing ones', () => {
    expect(pickLanguage(['python'], null, 'javascript', 'python')).toBe(
      'python',
    );
  });

  it("falls back to the problem's first language", () => {
    expect(pickLanguage(['python', 'javascript'], undefined)).toBe('python');
  });

  it('has nothing to pick when the problem offers no languages', () => {
    expect(pickLanguage([], 'python')).toBeUndefined();
  });
});

describe('isSafeReturnPath', () => {
  it('allows a path on this site', () => {
    expect(isSafeReturnPath('/problems/two-sum')).toBe(true);
  });

  it('refuses anything that could lead to another site', () => {
    expect(isSafeReturnPath('https://evil.example')).toBe(false);
    expect(isSafeReturnPath('//evil.example')).toBe(false);
    expect(isSafeReturnPath('/\\evil.example')).toBe(false);
    expect(isSafeReturnPath(null)).toBe(false);
  });
});
