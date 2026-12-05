import type { Scrobble } from '@/schemas/scrobble.ts';

const LISTEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function isRecentListen(listen: Pick<Scrobble, 'created_at'>, now: number): boolean {
  return new Date(listen.created_at).getTime() >= now - LISTEN_MAX_AGE;
}

function formatLength(millis: number): string {
  const total = Math.floor(millis / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return hours === 0 ? `${minutes}:${seconds}` : `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`;
}

export { formatLength, isRecentListen, LISTEN_MAX_AGE };
