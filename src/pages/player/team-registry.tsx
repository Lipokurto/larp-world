import { NavigationPlayer } from '../../components';
import { RegistrationStep } from './registration-step';

import bannerPattern from '../../assets/pattern/banner.png';

import s from './registry.module.css';

export function TeamRegistry(): JSX.Element {
  return (
    <div className={s.page}>
      <h1 className={s.title}>Регистрация команды</h1>

      <NavigationPlayer selectedLink='/player/regband' />

      <RegistrationStep index={1} label='Введение'>
        <div>Ознакомьтесь с <a className={s.link} href='https://larpdarkage.ru/rules/general' target='_blank' rel='noreferrer'>правилами мероприятия</a></div>
        <div>Ознакомьтесь с <a className={s.link} href='https://larpdarkage.ru/rules/location' target='_blank' rel='noreferrer'>правилами локации</a></div>
      </RegistrationStep>

      <RegistrationStep index={2} label='Бронь'>
        <div>Заполните свою заявку согласно шаблону:</div>

        <div className={s.panel}>
          <div className={s.field}><span className={s.fieldLabel}>Название команды</span><span className={s.fieldValue}>Принимаются только русскоязычные названия</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Символика банды</span><span className={s.fieldValue}>Картинка 440*500 пикселей*</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Группа в соц сетях</span><span className={s.fieldValue}>Ссылка на командную группу в соц сетях</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Капитан</span><span className={s.fieldValue}>Ссылка на капитана в соц сетях. ФИО игрока. Игровое имя персонажа</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Интендант</span><span className={s.fieldValue}>Ссылка на интенданта в соц сетях. ФИО игрока. Игровое имя персонажа</span></div>
        </div>

        <div>Заявку надо отправить** в сообщения <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы</a></div>
        <div>Обязательно дождитесь ответа что ваша заявка принята</div>
        <div className={s.block}>
          <i>* Шаблон для символики</i>
          <div><img src={bannerPattern} alt='' width={200} /></div>
        </div>
        <div className={s.footnote}><i>** Отправляя форму регистрации, вы соглашаетесь придерживаться правил установленных данным мероприятием</i></div>
      </RegistrationStep>

      <RegistrationStep index={3} label='Лагерь'>
        <div>Для команды наемников наличие своего лагеря ОБЯЗАТЕЛЬНОЕ требование:</div>
        <div>Предоставьте все возможные данные о планируемых строениях и средствах обороны единым файлом в сообщения <a className={s.link} href='https://vk.com/larpdarkage' target='_blank' rel='noreferrer'>группы</a>:</div>

        <div className={s.panel}>
          <h3 className={s.catalogTitle}>Сведенья по всему лагерю</h3>
          <div className={s.field}><span className={s.fieldLabel}>Название</span><span className={s.fieldValue}>Если ваш лагерь как-то именуется</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Количество людей</span><span className={s.fieldValue}>Сколько человек планируется в лагере на старте (и боевые и не боевые - все)</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Генератор</span><span className={s.fieldValue}>Наличие или отсутствие генератора</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Ответственный за АХЧ</span><span className={s.fieldValue}>Ссылка в соц сетях и ФИО (должен присутствовать на мероприятии)</span></div>
          <div className={s.field}>
            <span className={s.fieldLabel}>Штурмовая зона</span>
            <span className={s.fieldValue}>
              <div>Внутренняя - лагерь спроектирован на оборону внутри лагеря</div>
              <div>Внешняя - при штурме все силы обороны воюют за территорией лагеря</div>
            </span>
          </div>
          <h3 className={s.catalogTitle}>Отдельно по каждому строению</h3>
          <div className={s.field}><span className={s.fieldLabel}>Название</span><span className={s.fieldValue}>Можно использовать порядковые номера чтобы не путаться</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Изображение</span><span className={s.fieldValue}>Изображение планируемого строения или его фото в готовом виде</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Габариты</span><span className={s.fieldValue}>Длина, ширина, высота в метрах</span></div>
          <div className={s.field}><span className={s.fieldLabel}>Назначение</span><span className={s.fieldValue}>Кузница, госпиталь, жилой шатер, капитанский шатер, тюрьма, арсенал и т.д.</span></div>
        </div>

        <div>По всем вопросам допуска:</div>
        <div><a className={s.link} href='https://vk.com/id245595011' target='_blank' rel='noreferrer'>Мастер по общему допуску антуража</a></div>
      </RegistrationStep>

      <RegistrationStep index={4} label='Готово'>
        <div>Ваша команда является полностью подтвержденной если:</div>
        <ul className={s.list}>
          <li>Капитан и интендант прошли фотодопуск</li>
          <li>Минимум 5 человек команды прошли фотдопуск и сдали благотворительный взнос</li>
          <li>Есть фото вашего готового знамени</li>
        </ul>
      </RegistrationStep>
    </div>
  );
}
