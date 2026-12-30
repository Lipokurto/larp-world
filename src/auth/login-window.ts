import { User } from '../pages/main/type';
import { getAuthUrl } from '../pages/user/utils/auth-utils';

const CHANNEL_NAME = 'vk-login-window';
const STATE_KEY = 'vk-login-window-state';
const STATE_PREFIX = 'relogin-';

type LoginWindowMessage = {
  state: string,
  user?: User,
};

function createState(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return STATE_PREFIX + Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function isLoginWindowState(state: string | null): state is string {
  return Boolean(state?.startsWith(STATE_PREFIX));
}

export function isCurrentLoginWindow(state: string): boolean {
  return localStorage.getItem(STATE_KEY) === state;
}

// VK login leaves the page, so it runs in a second window to keep the forms on this one.
export async function openLoginWindow(): Promise<string> {
  // Browsers allow a new window only synchronously inside the click.
  const loginWindow = window.open('', 'vk-login', 'width=520,height=720');

  if (!loginWindow) {
    throw new Error('Браузер не открыл окно входа. Разрешите всплывающие окна для этого сайта и попробуйте ещё раз.');
  }

  const state = createState();
  localStorage.setItem(STATE_KEY, state);
  loginWindow.location.href = await getAuthUrl(
    process.env.REACT_APP_VK_ID,
    `${window.location.origin}/auth/callback`,
    'offline',
    state,
  );
  loginWindow.focus();

  return state;
}

export function reportLoginWindowResult(state: string, user?: User): void {
  const channel = new BroadcastChannel(CHANNEL_NAME);
  const message: LoginWindowMessage = { state, user };
  localStorage.removeItem(STATE_KEY);
  channel.postMessage(message);
  channel.close();
}

export function listenLoginWindow(onResult: (state: string, user?: User) => void): () => void {
  if (typeof BroadcastChannel === 'undefined') {
    return () => undefined;
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = (event: MessageEvent<LoginWindowMessage>) => {
    onResult(event.data.state, event.data.user);
  };

  return () => channel.close();
}
