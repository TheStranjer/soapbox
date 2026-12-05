import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';

import { useApi } from '@/hooks/useApi.ts';
import { useFeatures } from '@/hooks/useFeatures.ts';
import { useSettings } from '@/hooks/useSettings.ts';
import { scrobbleSchema, type Scrobble } from '@/schemas/scrobble.ts';
import { filteredArray } from '@/schemas/utils.ts';
import { isRecentListen } from '@/utils/listens.ts';

import type { PaginatedResult } from '@/utils/queries.ts';

const FRESH_AFTER_HIT = 60 * 1000;
const FRESH_AFTER_EMPTY = 10 * 60 * 1000;
const BACKOFF_AFTER_FAILURE = 5 * 60 * 1000;
const MAX_PARALLEL_REQUESTS = 4;
const RECENT_LISTENS = 3;

const ScrobbleKeys = {
  latest: (accountId: string) => ['scrobbles', 'latest', accountId] as const,
  recent: (accountId: string) => ['scrobbles', 'recent', accountId] as const,
  history: (accountId: string) => ['scrobbles', 'history', accountId] as const,
};

const scrobblesPath = (accountId: string) => `/api/v1/pleroma/accounts/${encodeURIComponent(accountId)}/scrobbles`;

interface LatestListen {
  listen: Scrobble | null;
  failed: boolean;
}

const queue: (() => void)[] = [];
let running = 0;

async function limited<T>(task: () => Promise<T>): Promise<T> {
  if (running >= MAX_PARALLEL_REQUESTS) {
    await new Promise<void>((resolve) => queue.push(resolve));
  }
  running++;
  try {
    return await task();
  } finally {
    running--;
    queue.shift()?.();
  }
}

function useLatestListen(accountId: string): Scrobble | null {
  const api = useApi();
  const queryClient = useQueryClient();
  const features = useFeatures();
  const { showListens } = useSettings();
  const isShown = features.scrobbles && showListens;

  const getLatestListen = async (): Promise<LatestListen> => {
    try {
      const response = await limited(() => api.get(scrobblesPath(accountId), { searchParams: { limit: 1 } }));
      const [listen] = filteredArray(scrobbleSchema).parse(await response.json());
      return { listen: listen ?? null, failed: false };
    } catch {
      const known = queryClient.getQueryData<LatestListen>(ScrobbleKeys.latest(accountId));
      return { listen: known?.listen ?? null, failed: true };
    }
  };

  const { data } = useQuery({
    queryKey: ScrobbleKeys.latest(accountId),
    queryFn: getLatestListen,
    enabled: isShown,
    staleTime: ({ state }) => {
      if (!state.data) return 0;
      if (state.data.failed) return BACKOFF_AFTER_FAILURE;
      return state.data.listen ? FRESH_AFTER_HIT : FRESH_AFTER_EMPTY;
    },
  });

  const listen = data?.listen;
  if (!isShown || !listen || !isRecentListen(listen, Date.now())) return null;
  return listen;
}

function useRecentListens(accountId: string | undefined): Scrobble[] {
  const api = useApi();
  const features = useFeatures();

  const getRecentListens = async (): Promise<Scrobble[]> => {
    const response = await api.get(scrobblesPath(accountId!), { searchParams: { limit: RECENT_LISTENS } });
    return filteredArray(scrobbleSchema).parse(await response.json()).slice(0, RECENT_LISTENS);
  };

  const { data } = useQuery({
    queryKey: ScrobbleKeys.recent(accountId ?? ''),
    queryFn: getRecentListens,
    enabled: features.scrobbles && !!accountId,
  });

  return data ?? [];
}

function useListenHistory(accountId: string | undefined) {
  const api = useApi();
  const features = useFeatures();

  const getListens = async (link: string | undefined): Promise<PaginatedResult<Scrobble>> => {
    const response = await api.get(link ?? scrobblesPath(accountId!));
    const next = response.next();
    return {
      result: filteredArray(scrobbleSchema).parse(await response.json()),
      link: next ?? undefined,
      hasMore: !!next,
    };
  };

  const result = useInfiniteQuery({
    queryKey: ScrobbleKeys.history(accountId ?? ''),
    queryFn: ({ pageParam }) => getListens(pageParam),
    enabled: features.scrobbles && !!accountId,
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.hasMore ? page.link : undefined,
  });

  return {
    ...result,
    data: result.data?.pages.flatMap((page) => page.result) ?? [],
  };
}

export { useLatestListen, useListenHistory, useRecentListens };
