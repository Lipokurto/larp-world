import React from 'react';

import { NavigationPlayer } from '../../components';
import { useAppSelector } from '../../redux/hooks';
import { RegistrationStep } from './registration-step';

import s from './registry.module.css';

function RegSteps(): JSX.Element {
  const { locations, buildings } = useAppSelector((state) => state.appData);

  const rolesTable = (
    <a className={s.link} href='https://docs.google.com/spreadsheets/d/10qtHRKDqcJN79-8Ef9Kjys25EFVoEp_bvDABDTudrRA/edit?usp=sharing' target='_blank' rel='noreferrer'>
      Таблица лимитов локаций
    </a>
  );

  return (
    <>
      <RegistrationStep index={1} label='Введение'>
        <div>Ознакомьтесь с <a className={s.link} href='https://larpdarkage.ru/rules/general' target='_blank' rel='noreferrer'>правилами мероприятия</a></div>
        <div>Ознакомьтесь с <a className={s.link} href='https://larpdarkage.ru/rules/location' target='_blank' rel='noreferrer'>правилами локации</a></div>
      </RegistrationStep>

      <RegistrationStep index={2} label='Бронь'>
        <div>Заполните свою заявку согласно шаблону:</div>

        <div className={s.panel}>
          <div className={s.field}>
            <span className={s.fieldLabel}>Тип строения</span>
            <span className={s.fieldValue}>Экономическая постройка, постройка для отдыха, коммерческая постройка</span>
          </div>
          <h3 className={s.catalogTitle}>Список всех доступных строений ({rolesTable})</h3>
          <div className={s.catalog}>
            {buildings.map(p => <div key={p.id} className={s.chip}>{p.type}</div>)}
          </div>
          <div className={s.field}>
            <span className={s.fieldLabel}>Название строение</span>
            <span className={s.fieldValue}>Принимаются только русскоязычные названия</span>
          </div>
          <div className={s.field}>
            <span className={s.fieldLabel}>Локация</span>
            <span className={s.fieldValue}>где строение будет расположена (квартал или определенный лагерь)</span>
          </div>
          <h3 className={s.catalogTitle}>Список всех доступных локаций</h3>
          <div className={s.catalog}>
            {locations.filter(p => p.type !== 'SECRET').map(p => <div key={p.id} className={s.chip}>{p.name}</div>)}
          </div>
          <div className={s.field}>
            <span className={s.fieldLabel}>Хозяин (ВК)</span>
            <span className={s.fieldValue}>Ссылка на хозяина в соц сетях.</span>
          </div>
          <div className={s.field}>
            <span className={s.fieldLabel}>Хозяин (ФИО)</span>
            <span className={s.fieldValue}>ФИО игрока. Игровое имя персонажа</span>
          </div>
        </div>

        <div>Заявку надо отправить* в сообщения <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы</a></div>
        <div>Обязательно дождитесь ответа что ваша заявка принята</div>
        <div className={s.block}>
          <div>По всем вопросам допуска:</div>
          <div><a className={s.link} href='https://vk.com/k.le_fay' target='_blank' rel='noreferrer'>Мастер по мистике и игровым предметам</a></div>
        </div>
        <a className={s.action} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>Написать в группу</a>
        <div className={s.footnote}><i>* Отправляя форму регистрации, вы соглашаетесь придерживаться правил установленных данным мероприятием</i></div>
      </RegistrationStep>

      <RegistrationStep index={3} label='Готово'>
        <div>Ваше строение полностью подтвержденным если:</div>
        <ul className={s.list}>
          <li>Хозяин строения прошел фотодопуск и оплатил благотворительный взноса</li>
          <li>Есть фото готовой вывески</li>
        </ul>
      </RegistrationStep>
    </>
  );
}

export function BuildingRegistry(): JSX.Element {
  return (
    <div className={s.page}>
      <h1 className={s.title}>Регистрация строения</h1>

      <NavigationPlayer selectedLink='/player/regbuild' />

      <RegSteps />
    </div>
  );
}
