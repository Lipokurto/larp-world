import React from 'react';

import { RecommendationDraft } from '../../../api/recommendations';
import { RECOMMENDATION_CATEGORIES } from './categories';
import {
  CITY_MAX,
  COMMENT_MAX,
  DraftErrors,
  TITLE_MAX,
  draftHasErrors,
  normalizeRecommendationDraft,
  validateRecommendationDraft,
} from './draft';

import s from './my-recommendations.module.css';

type Props = {
  heading: string,
  titleId: string,
  submitLabel: string,
  saving: boolean,
  submitDisabled?: boolean,
  error?: string,
  onSubmit: (draft: RecommendationDraft) => void,
  onClose: () => void,
};

const EMPTY_DRAFT = {
  title: '',
  url: '',
  category: '',
  city: '',
  comment: '',
};

export function RecommendationForm(props: Props): JSX.Element {
  const [draft, setDraft] = React.useState(EMPTY_DRAFT);
  const [errors, setErrors] = React.useState<DraftErrors>({});

  const update = (field: keyof typeof EMPTY_DRAFT, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const submit = () => {
    const nextErrors = validateRecommendationDraft(draft);
    setErrors(nextErrors);

    if (draftHasErrors(nextErrors) || props.saving || props.submitDisabled) {
      return;
    }

    props.onSubmit(normalizeRecommendationDraft(draft));
  };

  return (
    <>
      <div className={s.darkBG} onClick={props.saving ? undefined : props.onClose} />
      <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby={props.titleId}>
        <p className={s.modalTitle} id={props.titleId}>{props.heading}</p>
        <label className={s.field}>
          Название рекомендации
          <input
            className={s.input}
            value={draft.title}
            maxLength={TITLE_MAX}
            onChange={(event) => update('title', event.target.value)}
          />
          {errors.title && <span className={s.error}>{errors.title}</span>}
        </label>
        <label className={s.field}>
          Ссылка на рекомендацию
          <input
            className={s.input}
            value={draft.url}
            placeholder='https://'
            onChange={(event) => update('url', event.target.value)}
          />
          {errors.url && <span className={s.error}>{errors.url}</span>}
        </label>
        <label className={s.field}>
          Категория
          <select
            className={s.input}
            value={draft.category}
            onChange={(event) => update('category', event.target.value)}
          >
            <option value=''>Выберите категорию</option>
            {RECOMMENDATION_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          {errors.category && <span className={s.error}>{errors.category}</span>}
        </label>
        <label className={s.field}>
          Город
          <input
            className={s.input}
            value={draft.city}
            maxLength={CITY_MAX}
            placeholder='Необязательно'
            onChange={(event) => update('city', event.target.value)}
          />
          {errors.city && <span className={s.error}>{errors.city}</span>}
        </label>
        <label className={s.field}>
          Комментарий
          <textarea
            className={s.textarea}
            value={draft.comment}
            maxLength={COMMENT_MAX}
            onChange={(event) => update('comment', event.target.value)}
          />
          {errors.comment && <span className={s.error}>{errors.comment}</span>}
        </label>
        {props.error && <div className={s.error}>{props.error}</div>}
        <div className={s.modalActions}>
          <button
            type='button'
            className={s.button}
            onClick={submit}
            disabled={props.saving || props.submitDisabled}
          >
            {props.submitLabel}
          </button>
          <button type='button' className={s.button} onClick={props.onClose} disabled={props.saving}>
            Отмена
          </button>
        </div>
      </div>
    </>
  );
}
