import { z } from 'zod';

import { httpUrlSchema } from './utils.ts';

const optionalTextSchema = z.string().nullable().catch(null).transform((value) => value?.trim() ? value : null);

const optionalLinkSchema = httpUrlSchema.nullable().catch(null);

const scrobbleSchema = z.object({
  id: z.string(),
  title: z.string().catch(''),
  artist: optionalTextSchema,
  album: optionalTextSchema,
  length: z.number().nonnegative().nullable().catch(null),
  external_link: optionalLinkSchema,
  externalLink: optionalLinkSchema,
  created_at: z.string().datetime({ offset: true }).catch(new Date(0).toISOString()),
}).transform(({ externalLink, ...scrobble }) => ({
  ...scrobble,
  external_link: scrobble.external_link ?? externalLink,
}));

type Scrobble = z.infer<typeof scrobbleSchema>;

export { scrobbleSchema, type Scrobble };
