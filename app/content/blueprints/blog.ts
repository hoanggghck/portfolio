import type { Blueprint } from '~/types/content'

export const blog: Blueprint = {
  folders: [
    { path: 'FRONTEND/src/app', note: 'pages' },
    { path: 'FRONTEND/src/hooks', note: 'one query hook per topic' },
    { path: 'FRONTEND/src/lib', note: 'API client, cookies' },
    { path: 'BACKEND/src/modules', note: 'auth, blog, comment, reaction' },
    { path: 'BACKEND/src/common', note: 'guards, rate limit' },
    { path: 'docker-compose.yml', note: 'starts all four parts' },
  ],
  nodes: [
    { id: 'pages', title: 'Pages', note: 'App Router', row: 0, col: 0, span: 3.4 },
    { id: 'hooks', title: 'Hooks', note: 'Query', row: 0, col: 4.3, span: 3.4 },
    { id: 'client', title: 'API client', note: 'Axios', row: 0, col: 8.6, span: 3.4 },
    { id: 'guard', title: 'Token guard', note: 'in front of every private route', row: 1, col: 1, span: 10 },
    { id: 'auth', title: 'Auth', note: 'sign-in', row: 2, col: 0, span: 4 },
    { id: 'posts', title: 'Blog', note: 'posts, comments', row: 2, col: 4, span: 4 },
    { id: 'reactions', title: 'Reactions', note: 'likes, hot posts', row: 2, col: 8, span: 4 },
    { id: 'postgres', title: 'PostgreSQL', note: 'posts, users, sessions', row: 3, col: 0, span: 8, kind: 'store' },
    { id: 'redis', title: 'Redis', note: 'sets, rankings', row: 3, col: 8, span: 4, kind: 'store' },
  ],
  edges: [
    ['pages', 'hooks'],
    ['hooks', 'client'],
    ['client', 'guard'],
    ['guard', 'auth'],
    ['guard', 'posts'],
    ['guard', 'reactions'],
    ['auth', 'postgres'],
    ['posts', 'postgres'],
    ['reactions', 'redis'],
  ],
  groups: [
    { label: 'Next.js', rows: [0, 0], col: 0, span: 12 },
    { label: 'NestJS', rows: [1, 2], col: 0, span: 12 },
  ],
  walk: {
    title: 'The way of a like',
    steps: [
      { text: 'A page never calls the API itself. It uses a hook, which also refreshes the count afterwards.', at: ['pages', 'hooks'], file: 'FRONTEND/src/hooks/reaction/useReaction.ts' },
      { text: 'The client adds both tokens. If the access token has expired, it gets a new pair and tries again.', at: ['hooks', 'client'], file: 'FRONTEND/src/lib/base-api.private.ts' },
      { text: 'The guard checks them. A refresh token that was used before ends the session.', at: ['client', 'guard'], file: 'BACKEND/src/utils/checkAuthen.ts' },
      { text: 'Redis keeps who liked a post, so a second like counts for nothing. The first one lifts the post in the rankings.', at: ['guard', 'reactions', 'redis'], file: 'BACKEND/src/modules/reaction/reaction.service.ts' },
      { text: 'What has to last goes to PostgreSQL: posts, comments, users and sessions.', at: ['auth', 'posts', 'postgres'], file: 'BACKEND/src/database.module.ts' },
    ],
  },
}
