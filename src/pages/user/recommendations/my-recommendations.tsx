import React from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

import {
  CabinetRecommendations,
  RecommendationDraft,
  createCabinetRecommendation,
  fetchCabinetRecommendations,
} from '../../../api/recommendations';
import {
  recommendationCategoryLabel,
  recommendationStatusLabel,
} from './categories';
import { isSafeUrl } from './draft';
import { RecommendationForm } from './recommendation-form';
import likeHeartIcon from '../../../assets/icons/items/like-heart.svg';

import s from './my-recommendations.module.css';

type Props = {
  vkId: string,
};

function requestErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  return 'Не удалось отправить заявку';
}

function monthlyLimitActive(data: CabinetRecommendations): boolean {
  return typeof data.monthly_limit === 'number';
}

function monthlyRemaining(data: CabinetRecommendations): number | null {
  if (!monthlyLimitActive(data)) {
    return null;
  }

  if (typeof data.monthly_remaining === 'number') {
    return data.monthly_remaining;
  }

  return null;
}

function formatResetDate(value: string | null | undefined): string {
  if (!value) {
    return '';
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) {
    return value;
  }

  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function MyRecommendations(props: Props): JSX.Element {
  const [data, setData] = React.useState<CabinetRecommendations | null>(null);
  const [loadError, setLoadError] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [submitMessage, setSubmitMessage] = React.useState('');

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

  const closeModal = () => {
    if (!saving) {
      setModalOpen(false);
    }
  };

  const submit = async (draft: RecommendationDraft) => {
    try {
      setSaving(true);
      setSubmitMessage('');
      const next = await createCabinetRecommendation(props.vkId, draft);
      setData(next);
      setModalOpen(false);
      toast.success('Заявка отправлена');
    } catch (error) {
      const message = requestErrorMessage(error);
      setSubmitMessage(message);
      toast.error(message);

      if (axios.isAxiosError(error) && error.response?.data?.code === 'MONTHLY_LIMIT') {
        loadState().catch(() => undefined);
      }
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
  const showMonthlyLimit = monthlyLimitActive(data);
  const remaining = monthlyRemaining(data);
  const limitReached = remaining === 0;
  const resetDate = formatResetDate(data.limit_resets_at);
  const canSubmit = canCreate && !limitReached;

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
        {showMonthlyLimit && (
          <div className={s.limitWarning}>
            <p>
              Можно подать не больше {data.monthly_limit} рекомендаций в месяц. Лимит обновляется 1-го числа.
            </p>
            {remaining !== null && (
              <p>В этом месяце осталось: {remaining}.</p>
            )}
            {limitReached && (
              <p>
                Подать рекомендацию снова можно {resetDate ? `с ${resetDate}` : 'с 1-го числа следующего месяца'}.
              </p>
            )}
          </div>
        )}
        {submitMessage && <div className={s.limitWarning}>{submitMessage}</div>}
        {!canCreate && (
          <div className={s.hint}>
            Создать рекомендацию могут игроки, у которых был хотя бы один персонаж с оплаченным орг. взносом.
          </div>
        )}
        <div className={s.actions}>
          <button
            type='button'
            className={s.button}
            onClick={() => setModalOpen(true)}
            disabled={!canSubmit}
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
        <RecommendationForm
          heading='Создание рекомендации'
          titleId='recommendation-create-title'
          submitLabel='Создать'
          saving={saving}
          submitDisabled={!canSubmit}
          error={submitMessage}
          onSubmit={submit}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
