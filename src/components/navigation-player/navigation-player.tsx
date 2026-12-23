import React from 'react';
import { NavLink } from 'react-router-dom';

import { useResize } from '../utils/use-resize';

import s from './navigation-player.module.css';

type Links = {
  to: string,
  text: string,
};

type Props = {
  selectedLink: string,
};

const links: Links[] = [
  {
    to: '/player/registration',
    text: 'Регистрация игрока',
  },
  {
    to: '/player/regbuild',
    text: 'Регистрация строения',
  },
  {
    to: '/player/regpay',
    text: 'Регистрация взноса',
  },
];

export function NavigationPlayer(props: Props): JSX.Element {
  const { width } = useResize();

  const renderItems = links.map(p => {
    const active = p.to === props.selectedLink;

    return (
      <NavLink
        key={p.text}
        className={active ? s.tabActive : s.tab}
        to={p.to}
        aria-current={active ? 'page' : undefined}
        onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
          if (active) {
            event.preventDefault();
          }
          document.body.style.overflowY = 'visible';
        }}
      >
        {p.text}
      </NavLink>
    );
  });

  return (
    <div className={width >= 550 ? s.tabs : s.tabsStack}>
      {renderItems}
    </div>
  );
}
