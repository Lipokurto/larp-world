import { store } from '../redux/store';
import { loginPromptClosed, loginPromptOpened } from '../redux/user-slice';

let pending: { promise: Promise<boolean>, resolve: (signedIn: boolean) => void } | null = null;

export function requestLogin(): Promise<boolean> {
  if (pending) {
    return pending.promise;
  }

  let resolve: (signedIn: boolean) => void = () => undefined;
  const promise = new Promise<boolean>((done) => {
    resolve = done;
  });
  pending = { promise, resolve };
  store.dispatch(loginPromptOpened());

  return promise;
}

export function closeLoginPrompt(signedIn: boolean): void {
  const current = pending;
  pending = null;
  store.dispatch(loginPromptClosed());
  current?.resolve(signedIn);
}
