import React from 'react';
import Tooltip from 'react-tooltip-lite';

import { UserData } from '../type';
import { AchivmentModal } from '../components/forms/achivment-modal/achivment-modal';
import { AchivmentItem } from '../../../redux/app-data-slice';
import { useAppSelector } from '../../../redux/hooks';
import { getLocationNameById } from '../utils/get-location-name-by-id';
import { CharacterHistory } from '../character-history';
import { StatusCheck } from '../status-check';

import s from '../admin/pages/users/user-edit.module.css';

type Props = {
  userData: UserData,
  vkId: string,
}

export function CaptainPlayerCard(props: Props): JSX.Element {
  const [activeAchivment, setActiveAchivment] = React.useState<AchivmentItem | null>(null);
  const { achivments } = useAppSelector((state) => state.appData);
  const { userData } = props;
  const fullName = [userData.lastName.value, userData.firstName.value, userData.middleName.value]
    .filter(Boolean)
    .join(' ');
  const hasChar = Boolean(userData.charName.value || userData.role.value || userData.locationId.value);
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
              <div>
                <div className={s.title}>{fullName}</div>
                <div className={s.id}>{props.vkId}</div>
              </div>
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
            <div className={s.muted}>Персонаж не указан</div>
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
                  color='#efe2c4'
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
                <StatusCheck value={userData.playerRequest} />
              </div>
              <div className={s.mark}>
                <span>Фотодопуск</span>
                <StatusCheck value={userData.photoCheck} />
              </div>
              <div className={s.mark}>
                <span>Взнос</span>
                <StatusCheck value={userData.payment} />
              </div>
              <div className={s.mark}>
                <Tooltip
                  content='Краткая биография персонажа до начала мероприятия'
                  background='black'
                  color='#efe2c4'
                  direction='top'
                >
                  <span className={s.hint}>Квента</span>
                </Tooltip>
                {userData.story
                  ? <a href={userData.story} target='_blank' rel='noreferrer'><StatusCheck value={userData.story} /></a>
                  : <StatusCheck value={userData.story} />}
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
