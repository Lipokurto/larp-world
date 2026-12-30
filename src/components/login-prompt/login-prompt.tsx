import React from 'react';

import { closeLoginPrompt } from '../../auth/login-prompt-state';
import { listenLoginWindow, openLoginWindow } from '../../auth/login-window';
import { currentUser, refreshTokens } from '../../auth/tokens';
import { confirmDevAuth } from '../../pages/main/dev-user';
import { User } from '../../pages/main/type';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { loginSuccess } from '../../redux/user-slice';

import s from './login-prompt.module.css';

function LoginPromptDialog(): JSX.Element {
  const dispatch = useAppDispatch();
  const refreshPaused = useAppSelector((state) => Boolean(state.user.user?.refreshPaused));
  const [refreshing, setRefreshing] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);
  const [error, setError] = React.useState('');
  const firstButtonRef = React.useRef<HTMLButtonElement>(null);
  const windowStateRef = React.useRef('');

  const finish = React.useCallback((signedIn?: User) => {
    setWaiting(false);

    if (!signedIn) {
      setError('Не удалось войти через ВК. Попробуйте ещё раз.');
      return;
    }

    const previous = currentUser();

    if (previous && previous.id !== signedIn.id) {
      setError('Вы вошли под другой страницей ВК. Войдите под той, с которой открыли сайт.');
      return;
    }

    dispatch(loginSuccess(signedIn));
    closeLoginPrompt(true);
  }, [dispatch]);

  React.useEffect(() => {
    firstButtonRef.current?.focus();

    // Another tab can show its own prompt. Sharing one login would make both tabs spend the same refresh token.
    return listenLoginWindow((state, signedIn) => {
      if (state === windowStateRef.current) {
        finish(signedIn);
      }
    });
  }, [finish]);

  const handleLogin = async () => {
    setError('');

    try {
      if (process.env.REACT_APP_NEW === 'prod') {
        windowStateRef.current = await openLoginWindow();
        setWaiting(true);
        return;
      }

      finish(await confirmDevAuth());
    } catch (loginError: any) {
      setWaiting(false);
      setError(loginError.message);
    }
  };

  const handleRetry = async () => {
    setError('');
    setRefreshing(true);
    const outcome = await refreshTokens(true);

    if (outcome === 'refreshed') {
      closeLoginPrompt(true);
      return;
    }

    setRefreshing(false);

    if (outcome === 'unavailable') {
      setError('ВК пока не отвечает. Попробуйте чуть позже.');
    }
  };

  return (
    <>
      <div className={s.darkBG} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='login-prompt-title'>
        <h2 className={s.title} id='login-prompt-title'>
          {refreshPaused ? 'ВК не отвечает' : 'Войдите через ВК ещё раз'}
        </h2>
        <p className={s.text}>
          {refreshPaused
            ? 'Не удалось продлить вход. Вы остаётесь в кабинете, введённый текст никуда не денется. Повторите попытку или войдите ещё раз.'
            : 'Срок входа истёк. Введённый текст останется на месте, а действие продолжится после входа.'}
        </p>
        {waiting && <p className={s.text} role='status'>Завершите вход в открывшемся окне ВК.</p>}
        {error && <p className={s.error} role='alert'>{error}</p>}
        <div className={s.actions}>
          {refreshPaused && (
            <button ref={firstButtonRef} type='button' className={s.button} onClick={handleRetry} disabled={refreshing}>
              Повторить
            </button>
          )}
          <button
            ref={refreshPaused ? undefined : firstButtonRef}
            type='button'
            className={s.button}
            onClick={handleLogin}
            disabled={refreshing}
          >
            Войти через ВК
          </button>
          <button type='button' className={s.button} onClick={() => closeLoginPrompt(false)} disabled={refreshing}>
            Не сейчас
          </button>
        </div>
      </div>
    </>
  );
}

export function LoginPrompt(): JSX.Element | null {
  const isOpen = useAppSelector((state) => state.user.loginPromptOpen);

  return isOpen ? <LoginPromptDialog /> : null;
}
