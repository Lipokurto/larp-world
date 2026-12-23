import React from 'react';
import DataTable, { TableColumn } from 'react-data-table-component';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

import { darkTheme, PlayersData } from '../admin/pages/users/users-table';
import { renderStatusIcon, renderStatusIconFloat } from '../components/ui-kit/status';
import { playersTable } from '../../../api/user';
import { renderAchivments, Statistic, TableLoader } from '../components/ui-kit';
import { getLocationNameById } from '../utils/get-location-name-by-id';
import { useAppSelector } from '../../../redux/hooks';

import s from './regional-team.module.css';

type Props = {
  locationId: string,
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
  const vkId = String(player.id);

  return player.fullName.toLowerCase().includes(rawQuery) ||
    vkLink.includes(rawQuery) ||
    screenName.includes(normalizedQuery) ||
    vkId === normalizedQuery ||
    vkId === normalizedQuery.replace(/^id/, '');
}

function renderStory(story?: string): JSX.Element {
  if (story) {
    return <a href={story} target='_blank' rel='noreferrer'>Откр.</a>;
  }

  return renderStatusIcon(false);
}

function PlayerCard(props: { player: PlayersData }): JSX.Element {
  const { player } = props;
  const locationName = getLocationNameById(Number(player.locationId));

  return (
    <article className={s.card}>
      <div className={s.cardHeader}>
        <div className={s.cardName}>{player.fullName}</div>
        {renderAchivments(player.achivments)}
        <div className={s.cardId}>{player.id}</div>
      </div>

      {player.vkLink
        ? <a className={s.cardLink} href={player.vkLink} target='_blank' rel='noreferrer'>{player.vkLink}</a>
        : <div className={s.cardLink}>-</div>}

      <div className={s.cardMeta}>
        <div className={s.cardLabel}>Локация</div>
        <div>{locationName || '-'}</div>
      </div>

      <div className={s.cardStatuses}>
        <div className={s.cardStatus}>
          <span>Заявка</span>
          {renderStatusIcon(Boolean(player.request))}
        </div>
        <div className={s.cardStatus}>
          <span>Фото</span>
          {renderStatusIconFloat(player.photo?.toString())}
        </div>
        <div className={s.cardStatus}>
          <span>Взнос</span>
          {renderStatusIcon(Boolean(player.payment))}
        </div>
        <div className={s.cardStatus}>
          <span>Квента</span>
          {renderStory(player.story)}
        </div>
      </div>
    </article>
  );
}

export function RegionalTeam(props: Props): JSX.Element {
  const [storePlayersData, setStorePlayersData] = React.useState<PlayersData[]>([]);
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [tableWidth, setTableWidth] = React.useState<number | undefined>(undefined);
  const [isNarrow, setIsNarrow] = React.useState(() => window.matchMedia('(max-width: 1299px)').matches);
  const [isLoaded, setIsLoaded] = React.useState<boolean>(false);
  const tableBoxRef = React.useRef<HTMLDivElement>(null);
  const { allLocations } = useAppSelector((state) => state.appData);

  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 1299px)');
    const handleChange = () => setIsNarrow(media.matches);

    handleChange();
    media.addEventListener('change', handleChange);

    return () => media.removeEventListener('change', handleChange);
  }, []);

  React.useEffect(() => {
    const fetchPlayerInfo = async () => {
      try {
        const response = await axios.get(playersTable, { params: { location_id: props.locationId } });
        const playersDataDTO: PlayersData[] = response.data
          .map((p: any) => ({
            id: p.vk_id,
            fullName: [p.last_name, p.first_name, p.mid_name].filter(Boolean).join(' '),
            vkLink: p.vk_link,
            locationId: p.location_id?.toString(),
            request: p.player_request,
            role: p.role,
            photo: p.photo_check,
            story: p.story_link,
            payment: p.payment,
            achivments: p.achivments || [],
          }));
        setStorePlayersData(playersDataDTO);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      } finally {
        setIsLoaded(true);
      }
    };

    fetchPlayerInfo();
  }, [props.locationId]);

  const playersData = React.useMemo(() => {
    return storePlayersData.filter((player) => matchesSearch(player, searchQuery));
  }, [storePlayersData, searchQuery]);

  React.useLayoutEffect(() => {
    if (isNarrow || searchQuery.trim() || !tableBoxRef.current) {
      return;
    }

    const width = Math.round(tableBoxRef.current.getBoundingClientRect().width);

    if (width > 0) {
      setTableWidth(width);
    }
  }, [playersData, searchQuery, isNarrow, allLocations]);

  const requestAmount = storePlayersData.filter((player) => player.request).length;
  const photoAmount = storePlayersData.filter((player) => player.photo).length;
  const paymentAmount = storePlayersData.filter((player) => player.payment).length;

  const columns: TableColumn<PlayersData>[] = [
    { name: 'Ачивки', cell: (row: PlayersData) => renderAchivments(row.achivments), width: '50px' },
    { name: 'id', selector: (row: PlayersData) => row.id, width: '110px' },
    { name: 'ФИО', selector: (row: PlayersData) => row.fullName, width: '200px' },
    {
      name: 'ВК',
      cell: (row: PlayersData) => row.vkLink
        ? <a href={row.vkLink} target='_blank' rel='noreferrer' style={{ color: '#d4b06a' }}>{row.vkLink}</a>
        : '-',
      width: '200px',
    },
    { name: 'Локация', selector: (row: PlayersData) => getLocationNameById(Number(row.locationId)) || '-', width: '150px' },
    { name: 'Заявка', cell: (row: PlayersData) => renderStatusIcon(Boolean(row.request)), width: '50px' },
    { name: 'Фото', cell: (row: PlayersData) => renderStatusIconFloat(row.photo?.toString()), width: '50px' },
    { name: 'Взнос', cell: (row: PlayersData) => renderStatusIcon(Boolean(row.payment)), width: '50px' },
    { name: 'Квента', cell: (row: PlayersData) => renderStory(row.story), width: '78px' },
  ];

  return (
    <div className={s.page}>
      {isLoaded && (
        <div className={s.stats}>
          <Statistic label='Заявки' value={`${requestAmount}/${storePlayersData.length}`} />
          <Statistic label='Фотодопуск' value={`${photoAmount}/${storePlayersData.length}`} />
          <Statistic label='Взносы' value={`${paymentAmount}/${storePlayersData.length}`} />
        </div>
      )}

      <div
        className={`${s.box} ${isNarrow ? s.boxNarrow : ''}`}
        style={!isNarrow && tableWidth ? { width: `${tableWidth}px` } : undefined}
      >
        <div className={s.search}>
          <div className={s.searchLabel}>Поиск по ФИО, ссылке ВК или id</div>
          <div className={s.searchField}>
            <input
              name='playerSearch'
              type='text'
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className={searchQuery ? s.searchInputFilled : s.searchInput}
            />
            {searchQuery && (
              <button
                type='button'
                aria-label='Очистить поиск'
                title='Очистить поиск'
                onClick={() => setSearchQuery('')}
                className={s.searchClear}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {!isLoaded && <TableLoader />}

        {playersData.length > 0 && isNarrow && (
          <div className={s.cards}>
            {playersData.map((player) => <PlayerCard key={player.id} player={player} />)}
          </div>
        )}

        {playersData.length > 0 && !isNarrow && (
          <div ref={tableBoxRef}>
            <DataTable columns={columns} data={playersData} theme='dark' customStyles={darkTheme} />
          </div>
        )}

        {isLoaded && playersData.length === 0 && <div className={s.empty}>Некого показывать</div>}
      </div>

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </div>
  );
}
