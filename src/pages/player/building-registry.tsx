import React from 'react';
import { NavLink } from 'react-router-dom';

import { NavigationPlayer } from '../../components';
import { RegistrationStep } from './registration-step';

import s from './registry.module.css';

export function BuildingRegistry(): JSX.Element {
  return (
    <div className={s.page}>
      <h1 className={s.title}>Регистрация строения</h1>

      <NavigationPlayer selectedLink='/player/regbuild' />

      <RegistrationStep index={1} label='Капитан или регионал'>
        <div>
          Обратитесь к своему капитану или регионалу. Они указаны в{' '}
          <NavLink className={s.link} to='/player/roles'>сетке ролей</NavLink>
        </div>
      </RegistrationStep>

      <RegistrationStep index={2} label='Согласование'>
        <div>Согласуйте создание нового строения</div>
      </RegistrationStep>

      <RegistrationStep index={3} label='Заявка'>
        <div>Через капитана или регионала добавьте строение</div>
        <div>Вам понадобится сказать капитану или регионалу:</div>
        <ul className={s.list}>
          <li>Название строения</li>
          <li>Тип строения</li>
          <li>Кто хозяин</li>
        </ul>
      </RegistrationStep>

      <RegistrationStep index={4} label='Готово'>
        <div>Как только капитан или регионал оформят заявку, ваше строение будет добавлено</div>
        <div>У нас работает правило: «Нет вывески - нет строения», не забудьте сделать вывеску и привезти ее на игру</div>
      </RegistrationStep>
    </div>
  );
}
