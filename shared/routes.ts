import { z } from 'zod';
import { insertMatchSchema, insertStreamSchema, matches, streams } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  matches: {
    list: {
      method: 'GET' as const,
      path: '/api/matches',
      responses: {
        200: z.array(z.custom<typeof matches.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/matches/:id',
      responses: {
        200: z.custom<typeof matches.$inferSelect & { streams: typeof streams.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
  },
  streams: {
    create: {
      method: 'POST' as const,
      path: '/api/matches/:id/streams',
      input: insertStreamSchema.omit({ matchId: true }).extend({
        embedCode: z.string().optional()
      }),
      responses: {
        201: z.custom<typeof streams.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    vote: {
        method: 'POST' as const,
        path: '/api/streams/:id/vote',
        input: z.object({ increment: z.boolean() }),
        responses: {
            200: z.custom<typeof streams.$inferSelect>(),
            404: errorSchemas.notFound
        }
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
