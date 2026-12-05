import { describe, expect, it } from 'vitest';

import { scrobbleSchema } from './scrobble.ts';

describe('scrobbleSchema', () => {
  it('reads a listen', () => {
    const scrobble = scrobbleSchema.parse({
      id: '1',
      title: 'Duvet',
      artist: 'bôa',
      album: 'Twilight',
      length: 205000,
      external_link: 'https://example.test/duvet',
      created_at: '2026-12-01T12:00:00.000Z',
    });

    expect(scrobble).toEqual({
      id: '1',
      title: 'Duvet',
      artist: 'bôa',
      album: 'Twilight',
      length: 205000,
      external_link: 'https://example.test/duvet',
      created_at: '2026-12-01T12:00:00.000Z',
    });
  });

  it('reads the link from its camel-case spelling', () => {
    const scrobble = scrobbleSchema.parse({ id: '1', title: 'Duvet', externalLink: 'https://example.test/duvet' });
    expect(scrobble.external_link).toBe('https://example.test/duvet');
  });

  it('prefers the snake-case link', () => {
    const scrobble = scrobbleSchema.parse({
      id: '1',
      title: 'Duvet',
      external_link: 'https://example.test/snake',
      externalLink: 'https://example.test/camel',
    });
    expect(scrobble.external_link).toBe('https://example.test/snake');
  });

  it('drops a link that is not a web URL', () => {
    const scrobble = scrobbleSchema.parse({ id: '1', title: 'Duvet', external_link: 'javascript:alert(1)' });
    expect(scrobble.external_link).toBeNull();
  });

  it('treats a blank artist or album as missing', () => {
    const scrobble = scrobbleSchema.parse({ id: '1', title: 'Duvet', artist: ' ', album: '' });
    expect(scrobble.artist).toBeNull();
    expect(scrobble.album).toBeNull();
  });

  it('dates a listen without a valid date to the epoch', () => {
    const scrobble = scrobbleSchema.parse({ id: '1', title: 'Duvet', created_at: 'yesterday' });
    expect(scrobble.created_at).toBe(new Date(0).toISOString());
  });
});
