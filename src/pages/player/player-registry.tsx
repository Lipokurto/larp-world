import React from 'react';
import { NavLink, NavigateFunction, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { NavigationPlayer } from '../../components';
import { enterCabinetFromPage } from '../main/cabinet-request-auth';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { RegistrationStep } from './registration-step';

import s from './registry.module.css';

export function PlayerRegistry(): JSX.Element {
  const dispatch = useAppDispatch();
  const navigate: NavigateFunction = useNavigate();
  const { user } = useAppSelector((state) => state.user);

  const handleEnter = React.useCallback(async () => {
    await enterCabinetFromPage(dispatch, navigate, user);
  }, [dispatch, navigate, user]);

  return (
    <div className={s.page}>
      <h1 className={s.title}>Регистрация игрока</h1>

      <NavigationPlayer selectedLink='/player/registration' />

      <p className={s.note}>Регистрация является обязательным условием участия в мероприятии</p>

      <div className={s.start}>
        <button type='button' className={s.action} onClick={handleEnter}>
          Войти через ВК и создать кабинет
        </button>
      </div>

      <RegistrationStep index={1} label='Личный кабинет'>
        <div>Войдите через ВК и создайте личный кабинет или откройте уже существующий</div>
        <div>
          Перед созданием персонажа ознакомьтесь с{' '}
          <a className={s.link} href='https://larpdarkage.ru/rules/general' target='_blank' rel='noreferrer'>правилами мероприятия</a>
          {' '}и{' '}
          <NavLink className={s.link} to='/player/roles'>сеткой ролей</NavLink>
        </div>
        <button type='button' className={s.action} onClick={handleEnter}>
          Открыть личный кабинет
        </button>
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
        <div>
          Отправьте не более трёх фотографий в сообщения{' '}
          <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы ВК</a>
        </div>
        <div>После проверки статус фотодопуска появится в личном кабинете</div>
      </RegistrationStep>

      <RegistrationStep index={5} label='Проверка фото'>
        <div>Если по фотографиям понадобятся правки, вам напишут в личные сообщения ВК</div>
        <div>Если правок нет, вам также напишут: «Фотодопуск пройден»</div>
      </RegistrationStep>

      <RegistrationStep index={6} label='Квента'>
        <div>
          Отправьте ссылку на квенту персонажа в сообщения{' '}
          <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы ВК</a>
        </div>
        <div>Квента — краткая биография персонажа до начала мероприятия</div>
        <div>После проверки ссылка появится в карточке игрока</div>
      </RegistrationStep>

      <RegistrationStep index={7} label='Взнос'>
        <div>Оплатите организационный взнос по реквизитам во вкладке «Орг. взнос» личного кабинета</div>
        <div>
          <NavLink className={s.link} to='/user?tab=pay'>Открыть орг. взнос</NavLink>
        </div>
        <div>Статус оплаты появится в личном кабинете</div>
      </RegistrationStep>

      <RegistrationStep index={8} label='Мероприятие'>
        <div>Приезжайте на мероприятие</div>
      </RegistrationStep>

      <Toaster position='bottom-left' reverseOrder={false} />
    </div>
  );
}
