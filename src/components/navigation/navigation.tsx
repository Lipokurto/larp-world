import React from 'react';
import { NavigateFunction, useLocation, useNavigate } from 'react-router-dom';

import { NavButton } from '../button/nav-button';
import { NavigationModal } from '../navigation-modal/navigation-modal';
import { useResize } from '../utils/use-resize';
import { getCurrentPage } from './current-page';
import { help, player, world } from './lists';
import { ListItem } from './lists/type';

import s from './navigation.module.css';

type NavigationButton = {
  title: string,
  list: ListItem[] | null,
  link: string,
}

const buttons: NavigationButton[] = [
  { title: 'Главная', list: [], link: '/' },
  { title: 'Мир', list: world, link: '/world' },
  { title: 'Материалы', list: help, link: '/help' },
  { title: 'Игроку', list: player, link: '/player' },
];

const cabinetButton: NavigationButton = {
  title: 'Кабинет',
  list: [],
  link: '/user',
};

export function Navigation(): JSX.Element {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [list, setList] = React.useState<ListItem[] | null>(null);
  const [title, setTitle] = React.useState<string>('');
  const [link, setLink] = React.useState<string>('/');

  const [isMenuOpen, setIsMenuOpen] = React.useState<boolean>(false);

  const { width } = useResize();
  const location = useLocation();
  const currentPage = getCurrentPage(location.pathname);
  const visibleButtons = location.pathname === '/'
    ? buttons
    : [...buttons, cabinetButton];

  const navigate: NavigateFunction = useNavigate();

  const handleClick = React.useCallback((
    title: string,
    list: ListItem[] | null,
    link: string,
  ) => {
    if (title === 'Главная' || title === 'Кабинет') {
      setIsMenuOpen(false);
      return navigate(link);
    }

    setTitle(title);
    setList(list);
    setLink(link);
    setIsOpen(true);
    setIsMenuOpen(false);
  }, [navigate]);

  const renderSmallMenu = React.useMemo(() => {
    return (
      <>
        <div className={s.containerSmall}>
          <NavButton
            onclick={() => setIsMenuOpen(!isMenuOpen)}
            text='Меню'
            caption={currentPage?.label}
            active={Boolean(currentPage)}
          />
        </div>

        {isMenuOpen && (
          <div className={s.smallMenu}>
            {visibleButtons.map((p) => (
              <NavButton
                key={p.title}
                text={p.title}
                caption={currentPage?.section === p.title ? currentPage.label : undefined}
                active={currentPage?.section === p.title}
                onclick={() => handleClick(p.title, p.list, p.link)}
              />
            ))}
          </div>
        )}
      </>
    )
  }, [currentPage, handleClick, isMenuOpen, visibleButtons]);

  const renderNormMenu = React.useMemo(() => {
    return (
      <div className={s.container}>
        {visibleButtons.map((p) => (
          <NavButton
            key={p.title}
            text={p.title}
            caption={currentPage?.section === p.title ? currentPage.label : undefined}
            active={currentPage?.section === p.title}
            onclick={() => handleClick(p.title, p.list, p.link)}
          />
        ))}
      </div>
    )
  }, [currentPage, handleClick, visibleButtons]);

  return (
    <>
      {width > 850 ? renderNormMenu : renderSmallMenu}

      {isOpen && (
        <NavigationModal
          setIsOpen={setIsOpen}
          list={list}
          title={title}
          link={link}
        />
      )}
    </>
  )
}
