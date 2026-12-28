import React from 'react';
import { NavLink } from 'react-router-dom';

import { NavigationPlayer } from '../../components';
import { RegistrationStep } from './registration-step';

import s from './registry.module.css';

export function PlayerRegistry(): JSX.Element {
  return (
    <div className={s.page}>
      <h1 className={s.title}>Регистрация игрока</h1>

      <NavigationPlayer selectedLink='/player/registration' />

      <p className={s.note}>Регистрация является обязательным условием участия в мероприятии</p>

      <RegistrationStep index={1} label='Личный кабинет'>
        <div>Создайте личный кабинет или войдите в уже существующий через ВК</div>
        <div>
          Перед созданием персонажа ознакомьтесь с{' '}
          <a className={s.link} href='https://larpdarkage.ru/rules/general' target='_blank' rel='noreferrer'>правилами мероприятия</a>
          {' '}и{' '}
          <NavLink className={s.link} to='/player/roles'>сеткой ролей</NavLink>
        </div>
        <NavLink className={s.action} to='/user'>Открыть личный кабинет</NavLink>
      </RegistrationStep>

      <RegistrationStep index={2} label='Персонаж'>
        <div>В личном кабинете нажмите «Создать персонажа»</div>
        <div>Укажите имя персонажа, роль и локацию</div>
        <div>Некоторые роли могут быть заняты, поэтому не откладывайте заявку</div>
      </RegistrationStep>

      <RegistrationStep index={3} label='Модерация'>
        <div>Дождитесь модерации нового персонажа</div>
        <div>Если появятся вопросы по имени, роли или локации, вам напишут в личные сообщения ВК от имени официальной группы</div>
      </RegistrationStep>

      <RegistrationStep index={4} label='Фотодопуск'>
        <div>Прикрепите в личном кабинете фотографии для фотодопуска</div>
        <div>Можно прикрепить не более трёх фотографий</div>
      </RegistrationStep>

      <RegistrationStep index={5} label='Проверка фото'>
        <div>Если по фотографиям понадобятся правки, вам напишут в личные сообщения ВК</div>
        <div>Если правок нет, вам также напишут: «Фотодопуск пройден»</div>
      </RegistrationStep>

      <RegistrationStep index={6} label='Взнос'>
        <div>Оплатите организационный взнос по реквизитам во вкладке «Регистрация взноса» личного кабинета</div>
        <div>
          <NavLink className={s.link} to='/user?tab=pay'>Открыть регистрацию взноса</NavLink>
        </div>
        <div>Статус оплаты появится в личном кабинете</div>
      </RegistrationStep>

      <RegistrationStep index={7} label='Мероприятие'>
        <div>Приезжайте на мероприятие</div>
      </RegistrationStep>
    </div>
  );
}
