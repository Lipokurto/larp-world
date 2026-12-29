import { ListItem } from './lists/type';
import { help, player, world } from './lists';

type PageMatch = {
  section: string,
  label: string,
}

const extraPages: Record<string, PageMatch> = {
  '/world/war-bands': { section: 'Мир', label: 'Отряды' },
  '/world/people': { section: 'Мир', label: 'Жители города' },
  '/help/cargo-calc': { section: 'Материалы', label: 'Грузоподъемность' },
  '/help/build-calc': { section: 'Материалы', label: 'Мой строяк' },
  '/help/house-calc': { section: 'Материалы', label: 'Мой строяк' },
  '/player/regband': { section: 'Игроку', label: 'Регистрация команды' },
  '/user': { section: 'Кабинет', label: 'Личный кабинет' },
};

function sectionPages(section: string, prefix: string, list: ListItem[]): Record<string, PageMatch> {
  return list.reduce<Record<string, PageMatch>>((pages, item) => {
    pages[`${prefix}${item.link}`] = { section, label: item.label };
    return pages;
  }, {});
}

const pages: Record<string, PageMatch> = {
  ...sectionPages('Мир', '/world', world),
  ...sectionPages('Материалы', '/help', help),
  ...sectionPages('Игроку', '/player', player),
  ...extraPages,
};

export function getCurrentPage(pathname: string): PageMatch | null {
  const path = pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;

  return pages[path] || null;
}
