import React from 'react';

import { closeLoginPrompt } from '../../auth/login-prompt-state';
import { listenLoginWindow, openLoginWindow } from '../../auth/login-window';
import { currentUser } from '../../auth/tokens';
import { confirmDevAuth } from '../../pages/main/dev-user';
import { User } from '../../pages/main/type';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { loginSuccess } from '../../redux/user-slice';

import s from './login-prompt.module.css';

function LoginPromptDialog(): JSX.Element {
  const dispatch = useAppDispatch();
  const [waiting, setWaiting] = React.useState(false);
  const [error, setError] = React.useState('');
  const loginButtonRef = React.useRef<HTMLButtonElement>(null);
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
    loginButtonRef.current?.focus();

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

  return (
    <>
      <div className={s.darkBG} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='login-prompt-title'>
        <h2 className={s.title} id='login-prompt-title'>Войдите через ВК ещё раз</h2>
        <p className={s.text}>
          Срок входа истёк. Введённый текст останется на месте, а действие продолжится после входа.
        </p>
        {waiting && <p className={s.text} role='status'>Завершите вход в открывшемся окне ВК.</p>}
        {error && <p className={s.error} role='alert'>{error}</p>}
        <div className={s.actions}>
          <button ref={loginButtonRef} type='button' className={s.button} onClick={handleLogin}>
            Войти через ВК
          </button>
          <button type='button' className={s.button} onClick={() => closeLoginPrompt(false)}>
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
