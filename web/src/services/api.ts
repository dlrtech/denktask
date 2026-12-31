import type { Api } from './apiContract';
import { demoApi } from './demoApi';
import { serverApi } from './serverApi';

/** `npm run dev:server` ve `npm run build:server` gerçek sunucuyu, diğerleri demoyu kullanır. */
export const isDemo = import.meta.env.MODE !== 'server';

export const api: Api = isDemo ? demoApi : serverApi;
