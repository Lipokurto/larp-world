import React from 'react';

import { NavigationPlayer } from '../../components';
import { RegistrationStep } from './registration-step';

import s from './registry.module.css';

export function PlayerRegistry(): JSX.Element {
  return (
    <div className={s.page}>
      <h1 className={s.title}>Регистрация игрока</h1>

      <NavigationPlayer selectedLink='/player/registration' />

      <p className={s.note}>Регистрация является ОБЯЗАТЕЛЬНЫМ условием участия на мероприятии</p>

      <RegistrationStep index={1} label='Введение'>
        <div>Ознакомьтесь с <a className={s.link} href='https://larpdarkage.ru/rules/general' target='_blank' rel='noreferrer'>правилами мероприятия</a></div>
        <div>Ознакомьтесь с <a className={s.link} href='https://docs.google.com/spreadsheets/d/10qtHRKDqcJN79-8Ef9Kjys25EFVoEp_bvDABDTudrRA/edit?usp=sharing' target='_blank' rel='noreferrer'>таблицей ролей</a></div>
      </RegistrationStep>

      <RegistrationStep index={2} label='Бронь'>
        <div>Заполните свою заявку согласно шаблону:</div>

        <div className={s.panel}>
          <div className={s.field}><span className={s.fieldLabel}>ФИО</span><span className={s.fieldValue}>Свое реальное ФИО</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Имя персонажа</span><span className={s.fieldValue}>Имя своего игрового персонажа</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Профиль в соц сетях</span><span className={s.fieldValue}>Ссылка на ваш профиль в соц сетях для обратной связи</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Роль</span><span className={s.fieldValue}>Роль вашего персонажа</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Локация</span><span className={s.fieldValue}>Название лагеря или района города</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Возраст</span><span className={s.fieldValue}>Полных лет на момент начала мероприятия</span></div>
        </div>

        <div>Некоторые роли могут быть заняты, поэтому не затягивайте с подачей заявки</div>
        <div>Заявку надо отправить* в сообщения <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы</a></div>
        <div>Обязательно дождитесь ответа что ваша заявка принята</div>
        <div>Если ваша заявка принята - вам сообщат о создании личного кабинета, используя который вы можете следить за статусом своей заявки</div>
        <a className={s.action} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>Написать в группу</a>
        <div className={s.footnote}><i>* Отправляя форму регистрации, вы соглашаетесь придерживаться правил установленных данным мероприятием</i></div>
      </RegistrationStep>

      <RegistrationStep index={3} label='Концепт'>
        <div>Обсудите внешний вид своего персонажа с мастером по допуску в сообщениях <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы</a></div>
      </RegistrationStep>

      <RegistrationStep index={4} label='Сюжет'>
        <div>Исходя из вашей роли вас можно будет вписать в общий сюжет (это необязательный пункт)</div>
        <div><a className={s.link} href='https://vk.com/ho3gp9i' target='_blank' rel='noreferrer'>Мастер по сюжету</a></div>
        <div>Конечный вариант вашей квенты будет прикреплен мастером в вашем <a className={s.link} href='http://larpdarkage.ru/user' target='_blank' rel='noreferrer'>личном кабинете</a></div>
      </RegistrationStep>

      <RegistrationStep index={5} label='Фотодопуск'>
        <div>Для окончательного подтверждения вашей заявки вам требуется пройти обязательный фотодопуск</div>
        <div>Отправьте фото своего полного костюма в "Сообщения группы" с указанием своего ФИО</div>
        <div>Дождитесь подтверждения или комментария о возможных доработках</div>
      </RegistrationStep>

      <RegistrationStep index={6} label='Взнос'>
        <div>Для участия в мероприятии необходимо внести благотворительный взнос</div>
        <div><a className={s.link} href='https://larpdarkage.ru/player/regpay' target='_blank' rel='noreferrer'>Как сделать взнос</a></div>
      </RegistrationStep>
    </div>
  );
}
