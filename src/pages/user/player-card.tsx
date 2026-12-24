import React from 'react';
import { NavLink } from 'react-router-dom';
import Tooltip from 'react-tooltip-lite';

import { UserData } from './type';
import { AchivmentModal } from './components/forms/achivment-modal/achivment-modal';
import { AchivmentItem } from '../../redux/app-data-slice';
import { useAppSelector } from '../../redux/hooks';
import { getLocationNameById } from './utils/get-location-name-by-id';
import { CharacterHistory } from './character-history';

import s from './admin/pages/users/user-edit.module.css';
import local from './player-card.module.css';

type Props = {
  userData: UserData,
}

function photoLabel(value: string): string {
  if (value === '0.5') {
    return 'Условно';
  }

  if (value === '1') {
    return 'Есть';
  }

  return 'Нет';
}

export function PlayerCard(props: Props): JSX.Element {
  const [activeAchivment, setActiveAchivment] = React.useState<AchivmentItem | null>(null);
  const { achivments } = useAppSelector((state) => state.appData);
  const { userData } = props;
  const fullName = [userData.lastName.value, userData.firstName.value, userData.middleName.value]
    .filter(Boolean)
    .join(' ');
  const hasChar = Boolean(userData.locationId.value);
  const locationName = getLocationNameById(Number(userData.locationId.value));
  const currentAchivments = achivments.filter((item) => (
    userData.achivments.some((owned: any) => owned.achivment_id === item.id)
  ));

  return (
    <>
      <div className={s.page}>
        <section className={s.card}>
          <div className={s.identity}>
            <div className={s.header}>
              <div className={s.title}>{fullName}</div>
            </div>
          </div>

          {hasChar ? (
            <div className={s.meta}>
              <div className={s.metaLabel}>Персонаж</div>
              <div>{userData.charName.value || '—'}</div>
              <div className={s.metaLabel}>Роль</div>
              <div>{userData.role.value || '—'}</div>
              <div className={s.metaLabel}>Локация</div>
              <div>{locationName}</div>
            </div>
          ) : (
            <div className={local.register}>
              <div>Персонаж не найден</div>
              <div>
                Чтобы создать персонажа пройдите <NavLink to='/player/registration'>регистрацию</NavLink>
              </div>
            </div>
          )}

          <div className={s.achievements}>
            <div className={s.sectionLabel}>Достижения</div>
            {currentAchivments.length === 0 && <div className={s.muted}>Нет</div>}
            <div className={s.achievementList}>
              {currentAchivments.map((item) => (
                <Tooltip
                  key={item.id}
                  content={(
                    <div>
                      <div className={s.tooltipTitle}>{item.label}</div>
                      <div>{item.about}</div>
                    </div>
                  )}
                  background='black'
                  direction='top'
                >
                  <div className={s.achievementItem}>
                    <img
                      src={item.img}
                      alt={item.label}
                      className={s.achievementIcon}
                      onClick={() => setActiveAchivment(item)}
                    />
                  </div>
                </Tooltip>
              ))}
            </div>
          </div>

          <div className={s.participation}>
            <div className={s.marks}>
              <div className={s.mark}>
                <span>Заявка</span>
                <strong>{userData.playerRequest ? 'Есть' : 'Нет'}</strong>
              </div>
              <div className={s.mark}>
                <span>Фотодопуск</span>
                <strong>{photoLabel(userData.photoCheck?.toString() || '0')}</strong>
              </div>
              <div className={s.mark}>
                <span>Взнос</span>
                <strong>{userData.payment?.toString() || 'Нет'}</strong>
              </div>
              <div className={s.mark}>
                <Tooltip
                  content='Краткая биография персонажа до начала мероприятия'
                  background='black'
                  direction='top'
                >
                  <span className={s.hint}>Квента</span>
                </Tooltip>
                {userData.story
                  ? <a href={userData.story} target='_blank' rel='noreferrer'>Открыть</a>
                  : <strong>Нет</strong>}
              </div>
            </div>
          </div>
        </section>
      </div>

      <CharacterHistory items={userData.characterHistory} />

      {activeAchivment && (
        <AchivmentModal
          item={activeAchivment}
          setIsOpen={() => setActiveAchivment(null)}
        />
      )}
    </>
  );
}
