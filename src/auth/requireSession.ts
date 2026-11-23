import {
  replace,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router-dom';
import { loginDestination } from './redirects';
import { getAuthState, restoreSession } from './session';

export async function requireSession({
  request,
}: LoaderFunctionArgs | ActionFunctionArgs) {
  await restoreSession();
  request.signal.throwIfAborted();
  const state = getAuthState();
  if (state.status !== 'authenticated') {
    const { pathname, search, hash } = new URL(request.url);
    throw replace(loginDestination(`${pathname}${search}${hash}`));
  }
  return state.user;
}

export function withSession<
  Args extends LoaderFunctionArgs | ActionFunctionArgs,
  Result,
>(handler: (args: Args) => Result) {
  return async (args: Args) => {
    await requireSession(args);
    return handler(args);
  };
}
