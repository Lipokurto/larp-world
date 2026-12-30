import React from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

import {
  CabinetRecommendations,
  createCabinetRecommendation,
  fetchCabinetRecommendations,
} from '../../../api/recommendations';
import {
  RECOMMENDATION_CATEGORIES,
  recommendationCategoryLabel,
  recommendationStatusLabel,
} from './categories';
import likeHeartIcon from '../../../assets/icons/items/like-heart.svg';

import s from './my-recommendations.module.css';

type Props = {
  vkId: string,
};

type DraftErrors = {
  title?: string,
  url?: string,
  category?: string,
  city?: string,
  comment?: string,
};

const TITLE_MAX = 128;
const CITY_MAX = 64;
const COMMENT_MAX = 256;
const CITY_PATTERN = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s.'’-]*$/;

function hasUnsafeMarkup(value: string): boolean {
  return /[<>]/.test(value);
}

function isSafeUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.username && !parsed.password;
  } catch (error) {
    return false;
  }
}

function titleError(value: string): string | undefined {
  const title = value.trim();

  if (!title) {
    return 'Обязательное поле для заполнения';
  }

  if (title.length > TITLE_MAX) {
    return 'Не длиннее 128 символов';
  }

  if (hasUnsafeMarkup(title)) {
    return 'Проверьте название';
  }

  return undefined;
}

function urlError(value: string): string | undefined {
  const url = value.trim();

  if (!url) {
    return 'Обязательное поле для заполнения';
  }

  if (/\s/.test(url) || !isSafeUrl(url)) {
    return 'Ссылка должна начинаться с http:// или https://';
  }

  return undefined;
}

function cityError(value: string): string | undefined {
  const city = value.trim().replace(/\s+/g, ' ');

  if (!city) {
    return undefined;
  }

  if (city.length > CITY_MAX || hasUnsafeMarkup(city) || !CITY_PATTERN.test(city)) {
    return 'Проверьте город';
  }

  return undefined;
}

function commentError(value: string): string | undefined {
  const comment = value.trim();

  if (comment.length > COMMENT_MAX) {
    return 'Не длиннее 256 символов';
  }

  if (hasUnsafeMarkup(comment)) {
    return 'Проверьте комментарий';
  }

  return undefined;
}

function requestErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  return 'Не удалось отправить заявку';
}

export function MyRecommendations(props: Props): JSX.Element {
  const [data, setData] = React.useState<CabinetRecommendations | null>(null);
  const [loadError, setLoadError] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [url, setUrl] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [city, setCity] = React.useState('');
  const [comment, setComment] = React.useState('');
  const [errors, setErrors] = React.useState<DraftErrors>({});
  const [saving, setSaving] = React.useState(false);

  const loadState = React.useCallback(async () => {
    const next = await fetchCabinetRecommendations(props.vkId);
    setData(next);
    setLoadError('');
  }, [props.vkId]);

  React.useEffect(() => {
    loadState().catch(() => {
      setLoadError('Не удалось загрузить рекомендации');
    });
  }, [loadState]);

  const resetDraft = () => {
    setTitle('');
    setUrl('');
    setCategory('');
    setCity('');
    setComment('');
    setErrors({});
  };

  const openModal = () => {
    resetDraft();
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) {
      setModalOpen(false);
    }
  };

  const submit = async () => {
    const nextErrors = {
      title: titleError(title),
      url: urlError(url),
      category: category ? undefined : 'Выберите категорию',
      city: cityError(city),
      comment: commentError(comment),
    };
    setErrors(nextErrors);

    if (nextErrors.title || nextErrors.url || nextErrors.category || nextErrors.city || nextErrors.comment) {
      return;
    }

    try {
      setSaving(true);
      const next = await createCabinetRecommendation(props.vkId, {
        title: title.trim(),
        url: url.trim(),
        category,
        city: city.trim().replace(/\s+/g, ' '),
        comment: comment.trim(),
      });
      setData(next);
      setModalOpen(false);
      resetDraft();
      toast.success('Заявка отправлена');
    } catch (error) {
      toast.error(requestErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <div className={s.page}>
        <section className={s.card}>{loadError}</section>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={s.page}>
        <section className={s.card}>Загрузка...</section>
      </div>
    );
  }

  const canCreate = Boolean(data.can_create);

  return (
    <div className={s.page}>
      <section className={s.card}>
        <h2 className={s.title}>Мои рекомендации</h2>
        <ul className={s.rules}>
          <li>Создать рекомендацию могут игроки, у которых был хотя бы один персонаж с оплаченным орг. взносом.</li>
          <li>Лайк получают игроки, у которых хотя бы в одном сезоне оплачен орг. взнос.</li>
          <li>Ещё по одному лайку даёт каждое достижение, кроме бана и страйка.</li>
          <li>Создание заявки лайки не тратит.</li>
          <li>Заявка появляется здесь со статусом «Обрабатывается» и ждёт проверки.</li>
          <li>Лайки за предоставленные рекомендации нельзя отозвать.</li>
          <li>
            Если рекомендация утратила актуальность, напишите об этом в сообщениях{' '}
            <a href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы ВК</a>.
          </li>
          <li>Лайки можно заработать, только посещая наши мероприятия и зарабатывая достижения.</li>
        </ul>
        <div className={s.likes}>
          <img className={s.likesIcon} src={likeHeartIcon} alt='' />
          Доступно лайков: <span className={s.likesValue}>{data.likes_available}</span>
        </div>
        {!canCreate && (
          <div className={s.hint}>
            Создать рекомендацию могут игроки, у которых был хотя бы один персонаж с оплаченным орг. взносом.
          </div>
        )}
        <div className={s.actions}>
          <button
            type='button'
            className={s.button}
            onClick={openModal}
            disabled={!canCreate}
          >
            Добавить рекомендацию
          </button>
        </div>
      </section>

      <section className={s.card}>
        <h2 className={s.title}>Рекомендации сделанные мной</h2>
        {data.requests.length === 0 ? (
          <div className={s.muted}>Заявок пока нет</div>
        ) : (
          <div className={s.list}>
            {data.requests.map((item) => (
              <article key={item.id} className={s.item}>
                <div className={s.itemHead}>
                  <div className={s.itemTitle}>{item.title}</div>
                  <div className={s.itemLikes}>Лайки: {item.likesCount || 0}</div>
                </div>
                <div className={s.meta}>
                  <div className={s.metaLabel}>Статус</div>
                  <div className={s.status}>{recommendationStatusLabel(item.status)}</div>
                  <div className={s.metaLabel}>Категория</div>
                  <div>{recommendationCategoryLabel(item.category)}</div>
                  {item.city ? (
                    <>
                      <div className={s.metaLabel}>Город</div>
                      <div>{item.city}</div>
                    </>
                  ) : null}
                  <div className={s.metaLabel}>Ссылка</div>
                  <div>
                    {isSafeUrl(item.url) ? (
                      <a href={item.url} target='_blank' rel='noreferrer'>{item.url}</a>
                    ) : (
                      item.url || '—'
                    )}
                  </div>
                  {item.comment ? (
                    <>
                      <div className={s.metaLabel}>Комментарий</div>
                      <div>{item.comment}</div>
                    </>
                  ) : null}
                  {item.status === 'REJECTED' && item.rejectReason ? (
                    <>
                      <div className={s.metaLabel}>Причина</div>
                      <div>{item.rejectReason}</div>
                    </>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {modalOpen && (
        <>
          <div className={s.darkBG} onClick={closeModal} />
          <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='recommendation-create-title'>
            <p className={s.modalTitle} id='recommendation-create-title'>Создание рекомендации</p>
            <label className={s.field}>
              Название рекомендации
              <input
                className={s.input}
                value={title}
                maxLength={TITLE_MAX}
                onChange={(event) => setTitle(event.target.value)}
              />
              {errors.title && <span className={s.error}>{errors.title}</span>}
            </label>
            <label className={s.field}>
              Ссылка на рекомендацию
              <input
                className={s.input}
                value={url}
                placeholder='https://'
                onChange={(event) => setUrl(event.target.value)}
              />
              {errors.url && <span className={s.error}>{errors.url}</span>}
            </label>
            <label className={s.field}>
              Категория
              <select
                className={s.input}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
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
                value={city}
                maxLength={CITY_MAX}
                placeholder='Необязательно'
                onChange={(event) => setCity(event.target.value)}
              />
              {errors.city && <span className={s.error}>{errors.city}</span>}
            </label>
            <label className={s.field}>
              Комментарий
              <textarea
                className={s.textarea}
                value={comment}
                maxLength={COMMENT_MAX}
                onChange={(event) => setComment(event.target.value)}
              />
              {errors.comment && <span className={s.error}>{errors.comment}</span>}
            </label>
            <div className={s.modalActions}>
              <button type='button' className={s.button} onClick={submit} disabled={saving}>
                Создать
              </button>
              <button type='button' className={s.button} onClick={closeModal} disabled={saving}>
                Отмена
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
