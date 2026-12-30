import React from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

import { Chapter } from '../../../components';
import {
  fetchPublishedRecommendations,
  likePublishedRecommendation,
  PublishedRecommendation,
} from '../../../api/recommendations';
import {
  RECOMMENDATION_CATEGORIES,
  recommendationCategoryLabel,
} from '../../user/recommendations/categories';
import { useAppSelector } from '../../../redux/hooks';
import heartOutlineIcon from '../../../assets/icons/items/heart-outline.svg';

import s from './recommendations.module.css';

type SortKey = 'date' | 'likes';
type SortDir = 'desc' | 'asc';

function isSafeUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.username && !parsed.password;
  } catch (error) {
    return false;
  }
}

function createdTime(value: string): number {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function compareRecommendations(
  left: PublishedRecommendation,
  right: PublishedRecommendation,
  sortKey: SortKey,
  sortDir: SortDir,
): number {
  const direction = sortDir === 'asc' ? 1 : -1;

  if (sortKey === 'likes') {
    const byLikes = (left.likesCount - right.likesCount) * direction;
    if (byLikes !== 0) {
      return byLikes;
    }
  } else {
    const byDate = (createdTime(left.createdAt) - createdTime(right.createdAt)) * direction;
    if (byDate !== 0) {
      return byDate;
    }
  }

  return right.id - left.id;
}

function sortArrow(sortDir: SortDir): string {
  return sortDir === 'desc' ? '↓' : '↑';
}

function peopleLabel(count: number): string {
  const value = Math.abs(count) % 100;
  const last = value % 10;

  if (value > 10 && value < 20) {
    return 'людям';
  }

  if (last === 1) {
    return 'человеку';
  }

  return 'людям';
}

function requestErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  return 'Не удалось отдать лайк';
}

export function RecommendationsPage(): JSX.Element {
  const { user } = useAppSelector((state) => state.user);
  const vkId = user?.id || '';
  const [items, setItems] = React.useState<PublishedRecommendation[]>([]);
  const [canVote, setCanVote] = React.useState(false);
  const [likesAvailable, setLikesAvailable] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [sortKey, setSortKey] = React.useState<SortKey>('date');
  const [sortDir, setSortDir] = React.useState<SortDir>('desc');
  const [pendingId, setPendingId] = React.useState<number | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    setLoading(true);
    fetchPublishedRecommendations(vkId || undefined)
      .then((catalog) => {
        if (!cancelled) {
          setItems(Array.isArray(catalog.items) ? catalog.items : []);
          setCanVote(Boolean(catalog.can_vote));
          setLikesAvailable(Number(catalog.likes_available) || 0);
          setError('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Не удалось загрузить рекомендации');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [vkId]);

  const visible = React.useMemo(() => {
    const needle = query.trim().toLowerCase();

    return items
      .filter((item) => {
        const matchesTitle = !needle || item.title.toLowerCase().includes(needle);
        const matchesCategory = !category || item.category === category;
        return matchesTitle && matchesCategory;
      })
      .sort((left, right) => compareRecommendations(left, right, sortKey, sortDir));
  }, [items, query, category, sortKey, sortDir]);

  const handleSort = React.useCallback((nextKey: SortKey) => {
    if (sortKey === nextKey) {
      setSortDir((current) => (current === 'desc' ? 'asc' : 'desc'));
      return;
    }

    setSortKey(nextKey);
    setSortDir('desc');
  }, [sortKey]);

  const closeConfirm = React.useCallback(() => {
    if (!saving) {
      setPendingId(null);
    }
  }, [saving]);

  const confirmLike = React.useCallback(async () => {
    if (!vkId || pendingId === null || saving) {
      return;
    }

    setSaving(true);

    try {
      const result = await likePublishedRecommendation(vkId, pendingId);
      setItems((current) => current.map((item) => (
        item.id === result.id
          ? { ...item, likesCount: result.likesCount, likedByMe: true }
          : item
      )));
      setLikesAvailable(Number(result.likes_available) || 0);
      setPendingId(null);
    } catch (likeError) {
      toast.error(requestErrorMessage(likeError));
    } finally {
      setSaving(false);
    }
  }, [vkId, pendingId, saving]);

  return (
    <div className={s.page}>
      <Toaster position='bottom-left' reverseOrder={false} />
      <Chapter chapter='Рекомендации' />

      <div className={s.filters}>
        <label className={s.field}>
          <span className={s.label}>Поиск по названию</span>
          <span className={s.searchWrap}>
            <input
              className={s.input}
              type='text'
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder='Название рекомендации'
            />
            {query && (
              <button
                type='button'
                className={s.clear}
                aria-label='Очистить поиск'
                title='Очистить поиск'
                onClick={() => setQuery('')}
              >
                ×
              </button>
            )}
          </span>
        </label>

        <label className={s.field}>
          <span className={s.label}>Категория</span>
          <select
            className={s.select}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value=''>Все категории</option>
            {RECOMMENDATION_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>

        <div className={s.sorts}>
          <button
            type='button'
            className={sortKey === 'date' ? `${s.sort} ${s.sortActive}` : s.sort}
            onClick={() => handleSort('date')}
          >
            По дате добавления{sortKey === 'date' ? ` ${sortArrow(sortDir)}` : ''}
          </button>
          <button
            type='button'
            className={sortKey === 'likes' ? `${s.sort} ${s.sortActive}` : s.sort}
            onClick={() => handleSort('likes')}
          >
            По количеству лайков{sortKey === 'likes' ? ` ${sortArrow(sortDir)}` : ''}
          </button>
        </div>
      </div>

      {loading && <div className={s.state}>Загрузка...</div>}
      {!loading && error && <div className={s.state}>{error}</div>}
      {!loading && !error && items.length === 0 && (
        <div className={s.state}>Пока нет рекомендаций</div>
      )}
      {!loading && !error && items.length > 0 && visible.length === 0 && (
        <div className={s.state}>Ничего не найдено</div>
      )}

      {!loading && !error && visible.length > 0 && (
        <div className={s.cards}>
          {visible.map((item) => {
            const liked = Boolean(item.likedByMe);
            const showLikeButton = canVote && likesAvailable > 0 && !liked;

            return (
              <article key={item.id} className={s.card}>
                <div className={s.cardHead}>
                  <div className={s.cardMain}>
                    <h2 className={s.cardTitle}>{item.title}</h2>
                    <div className={s.meta}>
                      <span>
                        <span className={s.metaLabel}>Категория</span>
                        {recommendationCategoryLabel(item.category)}
                      </span>
                      <span>
                        <span className={s.metaLabel}>Город</span>
                        {item.city || '—'}
                      </span>
                    </div>
                  </div>
                  <div className={s.vote}>
                    <div className={s.liked}>
                      Понравилось {item.likesCount} {peopleLabel(item.likesCount)}
                    </div>
                    {liked && (
                      <div className={s.thanks}>
                        <span
                          className={s.thanksIcon}
                          style={{
                            WebkitMaskImage: `url(${heartOutlineIcon})`,
                            maskImage: `url(${heartOutlineIcon})`,
                          }}
                        />
                        Спасибо за ваш голос
                      </div>
                    )}
                    {showLikeButton && (
                      <button
                        type='button'
                        className={s.likeButton}
                        onClick={() => setPendingId(item.id)}
                      >
                        Отдать 1 лайк
                      </button>
                    )}
                  </div>
                </div>

                {item.comment ? (
                  <p className={s.comment}>{item.comment}</p>
                ) : null}

                {isSafeUrl(item.url) ? (
                  <a
                    className={s.linkButton}
                    href={item.url}
                    target='_blank'
                    rel='noreferrer'
                  >
                    Перейти по ссылке
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      <div className={s.note}>
        <p>В каталоге перечислены опубликованные рекомендации игроков, включая свои.</p>
        <p>Администрация сайта не несёт ответственности за качество предлагаемых товаров.</p>
        <p>Лайк можно отдать один раз, в том числе своей рекомендации. Отозвать лайк нельзя.</p>
        <p>
          Если вы нашли нерабочую ссылку или рекомендация больше не актуальна, так как услуги больше не предоставляются, сообщите об этом в сообщениях{' '}
          <a href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы ВК</a>.
        </p>
      </div>

      {pendingId !== null && (
        <>
          <div className={s.darkBG} onClick={closeConfirm} />
          <div className={s.modal} role='dialog' aria-modal='true' aria-labelledby='recommendation-like-title'>
            <p className={s.modalTitle} id='recommendation-like-title'>
              Вы уверены что хотите отдать свой лайк этой рекомендации? (отозвать лайк будет невозможно)
            </p>
            <div className={s.modalActions}>
              <button type='button' className={s.likeButton} onClick={confirmLike} disabled={saving}>
                Да
              </button>
              <button type='button' className={s.likeButton} onClick={closeConfirm} disabled={saving}>
                Отмена
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
