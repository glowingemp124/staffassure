import { selectUser } from '../slices/userSlice';
import { getSession } from './mock-session';
import { MockApiError } from './mock-error';
import { mockRoutes, runMockHandler } from './mock-handlers';

const LATENCY_MS = 450;

const toPattern = (path) => new RegExp(`^${path.replace(/:id/g, '([^/]+)')}$`);

const compiledRoutes = mockRoutes.map((route) => ({ ...route, pattern: toPattern(route.path) }));

const wait = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const toError = (status, message, errors) => ({ error: { status, data: { message, errors } } });

export const mockBaseQuery = async (args, { getState }) => {
  const { url, method = 'GET', body, params: query = {} } = typeof args === 'string' ? { url: args } : args;

  await wait(LATENCY_MS);

  const route = compiledRoutes.find((item) => item.method === method && item.pattern.test(url));

  if (!route) return toError(404, `No mock handler for ${method} ${url}`);

  const session = getSession(selectUser(getState())?.token);

  if (!route.isPublic && !session) return toError(401, 'Your session has expired. Please sign in again.');
  if (route.roles && !route.roles.includes(session.role)) return toError(403, 'You don’t have access to this');

  if (route.isPersonal && session.isPeeking) return toError(403, 'Profiles can’t be opened in peek mode');

  try {
    return { data: await runMockHandler(route, { body, query, params: url.match(route.pattern).slice(1), session }) };
  } catch (error) {
    if (error instanceof MockApiError) return toError(error.status, error.message, error.errors);
    throw error;
  }
};
