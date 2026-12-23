import React from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Tooltip from 'react-tooltip-lite';

import { PlayersData } from '../admin/pages/users/users-table';
import { playersTable } from '../../../api/user';
import { Statistic, TableLoader } from '../components/ui-kit';
import { getLocationNameById } from '../utils/get-location-name-by-id';
import { useAppSelector } from '../../../redux/hooks';
import { AchivmentItem } from '../../../redux/app-data-slice';
import { AchivmentModal } from '../components/forms/achivment-modal/achivment-modal';

import s from './captain-team.module.css';

type Props = {
  locationId: string,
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

function normalizeSearch(query: string): string {
  return query
    .trim()
    .toLowerCase()
    .replace(/^(https?:\/\/)+/, '')
    .replace(/^vk\.com\//, '')
    .replace(/\/$/, '');
}

function matchesSearch(player: PlayersData, query: string): boolean {
  const rawQuery = query.trim().toLowerCase();

  if (!rawQuery) {
    return true;
  }

  const normalizedQuery = normalizeSearch(query);
  const vkLink = (player.vkLink || '').toLowerCase();
  const screenName = normalizeSearch(vkLink);

  return player.fullName.toLowerCase().includes(rawQuery) ||
    vkLink.includes(rawQuery) ||
    screenName.includes(normalizedQuery);
}

function TeamCard(props: { player: PlayersData }): JSX.Element {
  const [activeAchivment, setActiveAchivment] = React.useState<AchivmentItem | null>(null);
  const { achivments } = useAppSelector((state) => state.appData);
  const { player } = props;
  const locationName = getLocationNameById(Number(player.locationId));
  const currentAchivments = achivments.filter((item) => (
    (player.achivments || []).some((owned) => owned.achivment_id === item.id)
  ));

  return (
    <>
      <article className={s.card}>
        <div className={s.name}>{player.fullName}</div>
        {player.vkLink
          ? <a className={s.link} href={player.vkLink} target='_blank' rel='noreferrer'>{player.vkLink}</a>
          : <div className={s.muted}>Нет ссылки</div>}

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
                <img
                  src={item.img}
                  alt={item.label}
                  className={s.achievementIcon}
                  onClick={() => setActiveAchivment(item)}
                />
              </Tooltip>
            ))}
          </div>
        </div>

        <div className={s.meta}>
          <div className={s.metaLabel}>Локация</div>
          <div>{locationName}</div>
        </div>

        <div className={s.marks}>
          <div className={s.mark}>
            <span>Заявка</span>
            <strong>{player.request ? 'Есть' : 'Нет'}</strong>
          </div>
          <div className={s.mark}>
            <span>Фото</span>
            <strong>{photoLabel(player.photo?.toString() || '0')}</strong>
          </div>
          <div className={s.mark}>
            <span>Взнос</span>
            <strong>{player.payment?.toString() || 'Нет'}</strong>
          </div>
        </div>
      </article>

      {activeAchivment && (
        <AchivmentModal
          item={activeAchivment}
          setIsOpen={() => setActiveAchivment(null)}
        />
      )}
    </>
  );
}

export function CaptainTeam(props: Props): JSX.Element {
  const [playersData, setPlayersData] = React.useState<PlayersData[]>([]);
  const [nameQuery, setNameQuery] = React.useState<string>('');
  const [isLoaded, setIsLoaded] = React.useState<boolean>(false);

  React.useEffect(() => {
    const fetchPlayerInfo = async () => {
      try {
        const response = await axios.get(playersTable, { params: { location_id: props.locationId } });
        const playersDataDTO: PlayersData[] = response.data
          .map((p: any) => ({
            id: p.vk_id,
            fullName: [p.last_name, p.first_name, p.mid_name].filter(Boolean).join(' '),
            vkLink: p.vk_link,
            locationId: p.location_id,
            request: p.player_request,
            role: p.role,
            photo: p.photo_check,
            payment: p.payment,
            achivments: p.achivments || [],
          }));
        setPlayersData(playersDataDTO);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      } finally {
        setIsLoaded(true);
      }
    };

    fetchPlayerInfo();
  }, [props.locationId]);

  const requestAmount = playersData.filter((player) => player.request).length;
  const photoAmount = playersData.filter((player) => player.photo?.toString() === '1').length;
  const paymentAmount = playersData.filter((player) => Boolean(player.payment)).length;
  const visiblePlayers = playersData.filter((player) => matchesSearch(player, nameQuery));

  return (
    <div className={s.page}>
      {isLoaded && (
        <div className={s.stats}>
          <Statistic label='Заявки' value={`${requestAmount}/${playersData.length}`} />
          <Statistic label='Фотодопуск' value={`${photoAmount}/${playersData.length}`} />
          <Statistic label='Взносы' value={`${paymentAmount}/${playersData.length}`} />
        </div>
      )}

      <div className={s.search}>
        <div className={s.searchLabel}>Поиск по ФИО или ссылке ВК</div>
        <div className={s.searchField}>
          <input
            name='playerSearch'
            type='text'
            value={nameQuery}
            onChange={(event) => setNameQuery(event.target.value)}
            className={nameQuery ? s.searchInputFilled : s.searchInput}
          />
          {nameQuery && (
            <button
              type='button'
              aria-label='Очистить поиск'
              title='Очистить поиск'
              onClick={() => setNameQuery('')}
              className={s.searchClear}
            >
              ×
            </button>
          )}
        </div>
      </div>

      {!isLoaded && <TableLoader />}
      {isLoaded && playersData.length === 0 && <div className={s.empty}>В команде пока никого нет</div>}
      {isLoaded && playersData.length > 0 && visiblePlayers.length === 0 && <div className={s.empty}>Никого не найдено</div>}

      <div className={s.cards}>
        {visiblePlayers.map((player) => (
          <TeamCard key={player.id} player={player} />
        ))}
      </div>

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </div>
  );
}
