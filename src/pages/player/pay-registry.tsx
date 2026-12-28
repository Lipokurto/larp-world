import React from 'react';

import { NavigationPlayer } from '../../components';
import { PayTimer } from './pay-timer';
import { RegistrationStep } from './registration-step';

import s from './registry.module.css';

type Props = {
  embedded?: boolean,
};

export function PayRegistry(props: Props): JSX.Element {
  const embedded = Boolean(props.embedded);

  return (
    <div className={s.page}>
      {!embedded && <h1 className={s.title}>Регистрация взноса</h1>}
      {embedded && <h2 className={s.title}>Регистрация взноса</h2>}

      {!embedded && <NavigationPlayer selectedLink='/player/regpay' />}

      <RegistrationStep index={1} label='Периоды'>
        <PayTimer />
      </RegistrationStep>

      <RegistrationStep index={2} label='Оплата'>
        <div>Оплата принимается только ПОСЛЕ подачи заявки</div>

        <div className={s.panel}>
          <div className={s.payPhone}>+79787917870</div>
          <div>Сбер</div>
          <div>Синицкий А. А.</div>
          <div>Комментарий: "Орг. взнос LARP мероприятия /ФИО за кого взнос/"</div>
        </div>
        <div>Взносы не возвращаются</div>
      </RegistrationStep>

      <RegistrationStep index={3} label='Данные'>
        <div>В личном сообщении написать <a className={s.link} href='https://vk.com/alex_sin_cube' target='_blank' rel='noreferrer'>координатору</a></div>

        <div>В сообщении указать:</div>
        <div className={s.panel}>
          <div>ФИО отправителя платежа</div>
          <div>Сумма</div>
          <div>Скрин платежа</div>
        </div>

        <div>Если все хорошо: в течении дня координатор подтвердит перевод и пришлет вам чек</div>
        <a className={s.action} href='https://vk.com/alex_sin_cube' target='_blank' rel='noreferrer'>Написать координатору</a>
      </RegistrationStep>

      <RegistrationStep index={4} label='Статус'>
        <div>Статус платежа отмечен в карточке игрока</div>
        <div><i>Статус обновляется не моментально</i></div>
        <div>Если возникнут вопросы пишите в сообщениях <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы</a></div>
      </RegistrationStep>
    </div>
  );
}
