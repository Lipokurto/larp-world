import React from 'react';
import { NavigateFunction, useLocation, useNavigate } from 'react-router-dom';

import { NavButton } from '../button/nav-button';
import { NavigationModal } from '../navigation-modal/navigation-modal';
import { useResize } from '../utils/use-resize';
import { getCurrentPage } from './current-page';
import { help, player, world } from './lists';
import { ListItem } from './lists/type';
import { api } from '../../api/request';
import { info } from '../../api/user';
import { useAppSelector } from '../../redux/hooks';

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

function initialLetter(value: string): string {
  const letter = value.trim().charAt(0);
  return letter ? `${letter.toUpperCase()}.` : '';
}

function cabinetShortName(lastName: string, firstName: string, middleName: string): string {
  const initials = [initialLetter(firstName), initialLetter(middleName)].filter(Boolean).join(' ');
  return [lastName.trim(), initials].filter(Boolean).join(' ');
}

export function Navigation(): JSX.Element {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [list, setList] = React.useState<ListItem[] | null>(null);
  const [title, setTitle] = React.useState<string>('');
  const [link, setLink] = React.useState<string>('/');

  const [isMenuOpen, setIsMenuOpen] = React.useState<boolean>(false);
  const [cabinetCaption, setCabinetCaption] = React.useState<string>('');
  const { isAuthenticated, user } = useAppSelector((state) => state.user);

  const { width } = useResize();
  const location = useLocation();
  const currentPage = getCurrentPage(location.pathname);
  const visibleButtons = location.pathname === '/'
    ? buttons
    : [...buttons, cabinetButton];

  React.useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setCabinetCaption('');
      return;
    }

    let cancelled = false;

    api.get(info, { params: { vk_id: user.id }, optionalAuth: true })
      .then((response) => {
        if (cancelled) {
          return;
        }

        setCabinetCaption(cabinetShortName(
          response.data.last_name || '',
          response.data.first_name || '',
          response.data.mid_name || '',
        ));
      })
      .catch(() => {
        if (!cancelled) {
          setCabinetCaption('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id, location.pathname]);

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
                caption={
                  p.title === 'Кабинет' && cabinetCaption
                    ? cabinetCaption
                    : currentPage?.section === p.title ? currentPage.label : undefined
                }
                active={currentPage?.section === p.title}
                onclick={() => handleClick(p.title, p.list, p.link)}
              />
            ))}
          </div>
        )}
      </>
    )
  }, [cabinetCaption, currentPage, handleClick, isMenuOpen, visibleButtons]);

  const renderNormMenu = React.useMemo(() => {
    return (
      <div className={s.container}>
        {visibleButtons.map((p) => (
          <NavButton
            key={p.title}
            text={p.title}
            caption={
              p.title === 'Кабинет' && cabinetCaption
                ? cabinetCaption
                : currentPage?.section === p.title ? currentPage.label : undefined
            }
            active={currentPage?.section === p.title}
            onclick={() => handleClick(p.title, p.list, p.link)}
          />
        ))}
      </div>
    )
  }, [cabinetCaption, currentPage, handleClick, visibleButtons]);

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
