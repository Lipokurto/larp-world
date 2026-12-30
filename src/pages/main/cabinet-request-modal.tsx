import React from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { NavLink } from 'react-router-dom';

import { api } from '../../api/request';
import { cabinetRequestCheck, cabinetRequestCreate } from '../../api/user';
import {
  CabinetRequestDraft,
  CabinetRequestErrors,
  sanitizeName,
  sanitizeSurname,
  validateCabinetRequest,
} from './cabinet-request-validation';

import s from './cabinet-request-modal.module.css';

type Props = {
  vkLink: string,
  onClose: () => void,
  onCreated: () => void,
};

const EMPTY_DRAFT: CabinetRequestDraft = {
  lastName: '',
  firstName: '',
  middleName: '',
};

function readErrorMessage(error: unknown): { message: string; field?: string; retryAfterMs?: number } {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data || {};
    return {
      message: data.message || 'Что-то пошло не так',
      field: data.field,
      retryAfterMs: Number(data.retry_after_ms) || undefined,
    };
  }

  return { message: 'Что-то пошло не так' };
}

export function CabinetPendingModal(props: { onClose: () => void }): JSX.Element {
  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={s.darkBG} onClick={props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='cabinet-pending-title'>
        <h2 className={s.title} id='cabinet-pending-title'>Ваш кабинет создается, подождите</h2>
        <div className={s.actions}>
          <button type='button' className={s.button} onClick={props.onClose}>Ок</button>
        </div>
      </div>
    </>
  );
}

export function CabinetRequestSuccessModal(props: { onClose: () => void }): JSX.Element {
  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  return (
    <>
      <div className={s.darkBG} onClick={props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='cabinet-success-title'>
        <h2 className={s.title} id='cabinet-success-title'>Благодарим за регистрацию</h2>
        <p className={s.successText}>В ближайшее время наш оператор обработает вашу заявку</p>
        <div className={s.actions}>
          <button type='button' className={s.button} onClick={props.onClose}>Ок</button>
        </div>
      </div>
    </>
  );
}

export function CabinetRequestModal(props: Props): JSX.Element {
  const [draft, setDraft] = React.useState<CabinetRequestDraft>(EMPTY_DRAFT);
  const [consent, setConsent] = React.useState(false);
  const [errors, setErrors] = React.useState<CabinetRequestErrors>({});
  const [formError, setFormError] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [cooldownUntil, setCooldownUntil] = React.useState(0);
  const [now, setNow] = React.useState(Date.now());

  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = 'visible';
    };
  }, []);

  React.useEffect(() => {
    if (cooldownUntil <= Date.now()) {
      return undefined;
    }

    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const cooldownLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
  const formLocked = isSubmitting || cooldownLeft > 0;
  const fieldsDisabled = isSubmitting;

  const startCooldown = (retryAfterMs?: number) => {
    const waitMs = retryAfterMs && retryAfterMs > 0 ? retryAfterMs : 8000;
    setCooldownUntil(Date.now() + waitMs);
    setNow(Date.now());
  };

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }

    props.onClose();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    let nextValue = value;

    if (name === 'lastName') {
      nextValue = sanitizeSurname(value);
    } else if (name === 'firstName' || name === 'middleName') {
      nextValue = sanitizeName(value);
    }

    setDraft((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError('');
  };

  const handleSubmit = async () => {
    if (formLocked) {
      return;
    }

    const nextErrors = validateCabinetRequest(draft, consent);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      last_name: draft.lastName.trim(),
      first_name: draft.firstName.trim(),
      middle_name: draft.middleName.trim(),
      consent: true,
    };

    setIsSubmitting(true);

    try {
      await api.post(cabinetRequestCheck, payload, { tokenInBody: true });
      await api.post(cabinetRequestCreate, payload, { tokenInBody: true });
      props.onCreated();
    } catch (error) {
      const parsed = readErrorMessage(error);

      if (axios.isAxiosError(error) && error.response?.data?.errors) {
        const serverErrors = error.response.data.errors;
        setErrors({
          lastName: serverErrors.last_name,
          firstName: serverErrors.first_name,
          middleName: serverErrors.middle_name,
          consent: serverErrors.consent,
        });
      } else if (parsed.message) {
        setFormError(parsed.message);
      } else {
        toast.error('Что-то пошло не так');
      }

      if (parsed.retryAfterMs) {
        startCooldown(parsed.retryAfterMs);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className={s.darkBG} onClick={handleClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='cabinet-request-title'>
        <h2 className={s.title} id='cabinet-request-title'>Создать личный кабинет</h2>
        <p className={s.vkAccount}>Страница ВК: {props.vkLink}</p>

        <label className={s.field}>
          <span className={s.label}>Фамилия</span>
          <input
            className={errors.lastName ? s.inputError : s.input}
            name='lastName'
            value={draft.lastName}
            onChange={handleChange}
            maxLength={128}
            autoComplete='family-name'
            disabled={fieldsDisabled}
          />
          {errors.lastName && <span className={s.error}>{errors.lastName}</span>}
        </label>

        <label className={s.field}>
          <span className={s.label}>Имя</span>
          <input
            className={errors.firstName ? s.inputError : s.input}
            name='firstName'
            value={draft.firstName}
            onChange={handleChange}
            maxLength={128}
            autoComplete='given-name'
            disabled={fieldsDisabled}
          />
          {errors.firstName && <span className={s.error}>{errors.firstName}</span>}
        </label>

        <label className={s.field}>
          <span className={s.label}>Отчество</span>
          <input
            className={errors.middleName ? s.inputError : s.input}
            name='middleName'
            value={draft.middleName}
            onChange={handleChange}
            maxLength={128}
            autoComplete='additional-name'
            disabled={fieldsDisabled}
          />
          {errors.middleName && <span className={s.error}>{errors.middleName}</span>}
        </label>

        <label className={errors.consent ? `${s.consent} ${s.consentError}` : s.consent}>
          <input
            type='checkbox'
            checked={consent}
            disabled={fieldsDisabled}
            onChange={(event) => {
              setConsent(event.target.checked);
              setErrors((prev) => ({ ...prev, consent: undefined }));
              setFormError('');
            }}
          />
          <span>
            Даю согласие на обработку персональных данных, которые указываю в этой форме.
            Подробнее в{' '}
            <NavLink to='/vk-policy' target='_blank' rel='noreferrer'>политике конфиденциальности</NavLink>.
          </span>
        </label>
        {errors.consent && <span className={s.error}>{errors.consent}</span>}
        {formError && <span className={s.error}>{formError}</span>}

        <div className={s.actions}>
          <button type='button' className={s.button} onClick={handleSubmit} disabled={formLocked}>
            {isSubmitting ? <span className={s.spinner} aria-label='Отправка заявки' /> : 'Создать'}
          </button>
          <button type='button' className={s.buttonSecondary} onClick={handleClose} disabled={fieldsDisabled}>
            Отмена
          </button>
        </div>

        {cooldownLeft > 0 && (
          <div className={s.hint}>Повторите через {cooldownLeft} с</div>
        )}
      </div>
    </>
  );
}
