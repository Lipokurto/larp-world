import React from 'react';

import { Chapter } from '../../../components';
import {
  fetchPublishedRecommendations,
  PublishedRecommendation,
} from '../../../api/recommendations';
import {
  RECOMMENDATION_CATEGORIES,
  recommendationCategoryLabel,
} from '../../user/recommendations/categories';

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

export function RecommendationsPage(): JSX.Element {
  const [items, setItems] = React.useState<PublishedRecommendation[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [sortKey, setSortKey] = React.useState<SortKey>('date');
  const [sortDir, setSortDir] = React.useState<SortDir>('desc');

  React.useEffect(() => {
    let cancelled = false;

    fetchPublishedRecommendations()
      .then((rows) => {
        if (!cancelled) {
          setItems(Array.isArray(rows) ? rows : []);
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
  }, []);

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

  return (
    <div className={s.page}>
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
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Лайки</th>
                <th>Название</th>
                <th>Категория</th>
                <th>Город</th>
                <th>Ссылка</th>
                <th>Комментарий</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td className={s.likes}>{item.likesCount}</td>
                  <td className={s.title}>{item.title}</td>
                  <td>{recommendationCategoryLabel(item.category)}</td>
                  <td>{item.city || '—'}</td>
                  <td>
                    {isSafeUrl(item.url) ? (
                      <a
                        className={s.linkButton}
                        href={item.url}
                        target='_blank'
                        rel='noreferrer'
                      >
                        Перейти по ссылке
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className={s.commentCell}>
                    {item.comment ? (
                      <span className={s.commentWrap}>
                        <span className={s.comment}>{item.comment}</span>
                        <span className={s.commentTip}>{item.comment}</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className={s.note}>
        <p>В каталоге рекомендаций перечислены только рекомендации, добавленные другими игроками.</p>
        <p>Администрация сайта не несёт ответственности за качество предлагаемых товаров.</p>
        <p>Лайки могут ставить только другие такие же игроки, лайки не отзываются.</p>
        <p>
          Если вы нашли нерабочую ссылку или рекомендация больше не актуальна, так как услуги больше не предоставляются, сообщите об этом в сообщениях{' '}
          <a href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы ВК</a>.
        </p>
      </div>
    </div>
  );
}
