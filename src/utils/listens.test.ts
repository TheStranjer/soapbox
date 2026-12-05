import { describe, expect, it } from 'vitest';

import { formatLength, isRecentListen, LISTEN_MAX_AGE } from './listens.ts';

describe('isRecentListen', () => {
  const now = Date.parse('2026-12-08T12:00:00.000Z');

  it('keeps a listen from the past week', () => {
    expect(isRecentListen({ created_at: '2026-12-02T12:00:00.000Z' }, now)).toBe(true);
  });

  it('keeps a listen exactly a week old', () => {
    expect(isRecentListen({ created_at: new Date(now - LISTEN_MAX_AGE).toISOString() }, now)).toBe(true);
  });

  it('drops a listen older than a week', () => {
    expect(isRecentListen({ created_at: new Date(now - LISTEN_MAX_AGE - 1).toISOString() }, now)).toBe(false);
  });
});

describe('formatLength', () => {
  it('writes minutes and seconds', () => {
    expect(formatLength(214_000)).toBe('3:34');
    expect(formatLength(5_000)).toBe('0:05');
  });

  it('drops a started second', () => {
    expect(formatLength(59_999)).toBe('0:59');
  });

  it('writes hours from one hour', () => {
    expect(formatLength(3_600_000)).toBe('1:00:00');
    expect(formatLength(3_725_000)).toBe('1:02:05');
  });
});
