import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import DataTable, { TableColumn } from 'react-data-table-component';
import { BsFillPersonPlusFill } from 'react-icons/bs';
import { HiOutlineChartBar } from 'react-icons/hi';

import { api } from '../../../../../api/request';
import { playersTable } from '../../../../../api/user';
import { renderStatusIcon, renderStatusIconFloat } from '../../../components/ui-kit/status';
import { renderAchivments, SelectForm, TableLoader } from '../../../components/ui-kit';
import { getLocationNameById } from '../../../utils/get-location-name-by-id';
import { useAppSelector } from '../../../../../redux/hooks';
import filterResetIcon from '../../../../../assets/icons/filter-reset.png';
import editPlayerIcon from '../../../../../assets/icons/edit-player.png';
import { CreateUserModal } from './create-user-modal';
import { StatisticsModal } from './statistics-modal';

import s from './users-table.module.css';

export const darkTheme = {
  headCells: {
    style: {
      paddingLeft: '8px',
      paddingRight: '8px',
      fontSize: '15px',
      fontWeight: 'bold',
      backgroundColor: '#1a1a1a',
      color: '#ffffff',
    },
  },
  cells: {
    style: {
      paddingLeft: '8px',
      paddingRight: '8px',
      fontSize: '0.875rem',
      color: '#f8f8f8',
      backgroundColor: '#2d2d2d',
    },
  },
};

export type PlayersData = {
  id: number,
  fullName: string,
  char?: string,
  vkLink: string,
  locationId?: string,
  role?: string,
  story?: string,
  photo: string,
  payment: string,
  request: boolean,
  achivments?: { achivment_id: number }[],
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

function renderEditButton(player: PlayersData, onEdit: (player: PlayersData) => void): JSX.Element {
  return (
    <button
      type='button'
      aria-label='Редактировать'
      title='Редактировать'
      onClick={() => onEdit(player)}
      style={{
        width: 28,
        height: 28,
        padding: 0,
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        flex: '0 0 auto',
      }}
    >
      <img src={editPlayerIcon} alt='' style={{ width: 28, height: 28, display: 'block' }} />
    </button>
  );
}

function PlayerCard(props: {
  player: PlayersData,
  onEdit: (player: PlayersData) => void,
}): JSX.Element {
  const { player } = props;
  const locationName = getLocationNameById(Number(player.locationId));

  return (
    <article className={s.card}>
      <div className={s.cardHeader}>
        {renderEditButton(player, props.onEdit)}
        <div className={s.cardName}>{player.fullName}</div>
        {renderAchivments(player.achivments)}
        <div className={s.cardId}>{player.id}</div>
      </div>

      <a className={s.cardLink} href={player.vkLink} target='_blank' rel='noreferrer'>{player.vkLink}</a>

      <div className={s.cardMeta}>
        <div className={s.cardLabel}>Персонаж</div>
        <div>{player.char || '-'}</div>
        <div className={s.cardLabel}>Роль</div>
        <div>{player.role || '-'}</div>
        <div className={s.cardLabel}>Локация</div>
        <div>{locationName}</div>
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
          {player.payment || renderStatusIcon(false)}
        </div>
        <div className={s.cardStatus}>
          <span>Квента</span>
          {player.story
            ? <a href={player.story} target='_blank' rel='noreferrer'>Откр.</a>
            : renderStatusIcon(false)}
        </div>
      </div>
    </article>
  );
}

type TableProps = {
  onEdit: (player: PlayersData) => void,
  canCreate?: boolean,
  status: string,
}

export function UsersTable(props: TableProps): JSX.Element {
  const [filterLocation, setFilterLocation] = React.useState<string | undefined>(undefined);
  const [nameQuery, setNameQuery] = React.useState<string>('');
  const [storePlayersData, setStorePlayersData] = React.useState<PlayersData[]>([]);
  const [playersData, setPlayersData] = React.useState<PlayersData[]>([]);
  const [tableWidth, setTableWidth] = React.useState<number | undefined>(undefined);
  const tableBoxRef = React.useRef<HTMLDivElement>(null);
  const [isNarrow, setIsNarrow] = React.useState(() => window.matchMedia('(max-width: 1330px)').matches);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isCreateOpen, setIsCreateOpen] = React.useState<boolean>(false);
  const [isStatsOpen, setIsStatsOpen] = React.useState<boolean>(false);
  const { allLocations, locations } = useAppSelector((state) => state.appData);

  const fetchPlayerInfo = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get(playersTable);
      const playersDataDTO: PlayersData[] = response.data
        .filter((e: any) => e.status !== 'ADMIN')
        .map((p: any) => ({
          id: p.vk_id,
          fullName: `${p.last_name} ${p.first_name} ${p.mid_name || ''}`,
          char: p.char_name,
          vkLink: p.vk_link,
          locationId: p.location_id?.toString(),
          request: p.player_request,
          role: p.role,
          photo: p.photo_check,
          payment: p.payment,
          story: p.story_link,
          achivments: p.achivments || [],
        }));
      setStorePlayersData(() => playersDataDTO);
      setPlayersData(() => playersDataDTO);
    } catch (err) {
      toast.error('Ошибка при получении данных');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 1330px)');
    const handleChange = () => setIsNarrow(media.matches);

    handleChange();
    media.addEventListener('change', handleChange);

    return () => media.removeEventListener('change', handleChange);
  }, []);

  React.useEffect(() => {
    fetchPlayerInfo();
  }, [fetchPlayerInfo]);

  React.useEffect(() => {
    const filteredData = storePlayersData.filter((player) => {
      const matchesLocation = !filterLocation || player.locationId === filterLocation;

      return matchesLocation && matchesSearch(player, nameQuery);
    });

    setPlayersData(filteredData);
  }, [filterLocation, nameQuery, storePlayersData])

  React.useLayoutEffect(() => {
    if (filterLocation || nameQuery.trim() || !tableBoxRef.current) {
      return;
    }

    const width = Math.round(tableBoxRef.current.getBoundingClientRect().width);
    if (width > 0) {
      setTableWidth(width);
    }
  }, [playersData, filterLocation, nameQuery]);

  const renderUsersTable = React.useMemo(() => {
    if (isLoading && storePlayersData.length === 0) {
      return <TableLoader />;
    }

    const columns: TableColumn<PlayersData>[] = [
      { name: '', cell: (row: PlayersData) => renderEditButton(row, props.onEdit), width: '44px' },
      { name: 'id', selector: (row: PlayersData) => row.id, width: '110px' },
      { name: 'Ачивки', cell: (row: PlayersData) => renderAchivments(row.achivments), width: '50px' },
      { name: 'ФИО', selector: (row: PlayersData) => row.fullName, width: '200px' },
      { name: 'ВК', cell: (row: PlayersData) => <a href={row.vkLink} target='_blank' rel="noreferrer" style={{ color: '#d4b06a' }}>{row.vkLink}</a>, width: '200px' },
      { name: 'Персонаж', selector: (row: PlayersData) => row.char || '-', maxWidth: '200px' },
      { name: 'Роль', selector: (row: PlayersData) => row.role || '-', maxWidth: '200px' },
      { name: 'Локация', selector: (row: PlayersData) => getLocationNameById(Number(row.locationId)), width: '150px' },
      { name: 'Заявка', cell: (row: PlayersData) => renderStatusIcon(Boolean(row.request)), width: '50px' },
      { name: 'Фото', cell: (row: PlayersData) => renderStatusIconFloat(row.photo?.toString()), width: '50px' },
      { name: 'Взнос', cell: (row: PlayersData) => row.payment || renderStatusIcon(false), width: '50px' },
      { name: 'Квента', cell: (row: PlayersData) => <a href={row.story} target="_blank">{row.story ? 'Откр.' : renderStatusIcon(false)}</a>, width: '78px' },
    ];

    const data: PlayersData[] = playersData.map((p) => ({
      id: p.id,
      fullName: p.fullName,
      vkLink: p.vkLink,
      char: p.char,
      role: p.role,
      locationId: p.locationId,
      photo: p.photo,
      payment: p.payment,
      request: p.request,
      story: p.story,
      achivments: p.achivments,
    }))

    if (playersData.length > 0 && isNarrow) {
      return (
        <div className={s.cards}>
          {playersData.map((player) => <PlayerCard key={player.id} player={player} onEdit={props.onEdit} />)}
        </div>
      );
    }

    if (playersData.length > 0) {
      return (
        <div ref={tableBoxRef} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <DataTable columns={columns} data={data} theme='dark' customStyles={darkTheme}/>
        </div>
      )
    }

    return <div>Некого показывать</div>;
  }, [playersData, storePlayersData, filterLocation, nameQuery, allLocations, isNarrow, isLoading, props.onEdit]);

  const handleChangeFilter = React.useCallback((e: any) => {
    const { value } = e.target;
    setFilterLocation(value === '0' ? undefined : value);
  }, []);

  const handleNameSearch = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setNameQuery(e.target.value);
  }, []);

  const handleClearSearch = React.useCallback(() => {
    setNameQuery('');
  }, []);

  const handleReset = React.useCallback(() => {
    setFilterLocation(undefined);
  }, []);

  const isFilterActive = Boolean(filterLocation);

  const renderToolbar = React.useMemo(() => {
    return (
      <div style={{
        width: isNarrow ? '100%' : (tableWidth ? `${tableWidth}px` : '100%'),
        display: 'flex',
        flexDirection: isNarrow ? 'column' : 'row',
        alignItems: isNarrow ? 'stretch' : 'flex-end',
        gap: 8,
        margin: '4px 0 12px',
        boxSizing: 'border-box',
      }}>
        <div style={{ flex: 1, minWidth: 0, width: isNarrow ? '100%' : undefined }}>
          <div style={{ color: '#e2cc96', fontSize: 15, marginBottom: 4 }}>Поиск по ФИО, ссылке ВК или vk id</div>
          <div style={{ position: 'relative' }}>
            <input
              name='playerSearch'
              type='text'
              value={nameQuery}
              onChange={handleNameSearch}
              style={{
                color: '#efe2c4',
                backgroundColor: 'rgba(8, 6, 5, 0.92)',
                width: '100%',
                height: 32,
                boxSizing: 'border-box',
                fontSize: 20,
                fontFamily: 'Oswald',
                border: '1px solid rgba(168, 132, 70, 0.85)',
                padding: nameQuery ? '4px 32px 4px 8px' : '4px 8px',
              }}
            />
            {nameQuery && (
              <button
                type='button'
                aria-label='Очистить поиск'
                title='Очистить поиск'
                onClick={handleClearSearch}
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: 32,
                  height: 32,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  color: '#e2cc96',
                  fontSize: 22,
                  lineHeight: '32px',
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 8,
          width: isNarrow ? '100%' : undefined,
        }}>
          <div style={{ flex: isNarrow ? 1 : undefined, minWidth: 0 }}>
            <SelectForm
              label='Фильтр по локации'
              name='locationId'
              value={filterLocation || '0'}
              onSelectChange={handleChangeFilter}
              locationsList={locations}
              isAdmin={true}
              width={isNarrow ? '100%' : '300px'}
              compact={true}
            />
          </div>

          <button
            type='button'
            aria-label='Сброс фильтра'
            title='Сброс фильтра'
            disabled={!isFilterActive}
            onClick={handleReset}
            style={{
              width: 36,
              height: 32,
              padding: 0,
              border: 'none',
              background: 'transparent',
              cursor: isFilterActive ? 'pointer' : 'default',
              opacity: isFilterActive ? 1 : 0.28,
              filter: isFilterActive ? 'none' : 'grayscale(1)',
              flex: '0 0 auto',
            }}
          >
            <img src={filterResetIcon} alt='' style={{ width: 32, height: 32, display: 'block' }} />
          </button>
        </div>
      </div>
    );
  }, [nameQuery, handleNameSearch, handleClearSearch, filterLocation, allLocations, handleChangeFilter, handleReset, isFilterActive, tableWidth, isNarrow]);

  return (
    <>
      <div style={{
        marginTop: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          width: isNarrow ? 'min(720px, calc(100vw - 24px))' : 'fit-content',
          maxWidth: 'calc(100vw - 24px)',
        }}>
          <h3 style={{ color: '#efe2c4', textAlign: 'center' }}>Список всех заявок</h3>
          {renderToolbar}
          <div className={s.actions}>
            {props.canCreate && (
              <button
                type='button'
                className={s.actionButton}
                aria-label='Добавить игрока'
                title='Добавить игрока'
                onClick={() => setIsCreateOpen(true)}
              >
                <BsFillPersonPlusFill className={s.actionIcon} />
                <span className={s.actionLabel}>Добавить игрока</span>
              </button>
            )}
            <button
              type='button'
              className={s.actionButton}
              aria-label='Статистика'
              title='Статистика'
              onClick={() => setIsStatsOpen(true)}
            >
              <HiOutlineChartBar className={s.actionIcon} />
              <span className={s.actionLabel}>Статистика</span>
            </button>
          </div>
          {renderUsersTable}
        </div>
      </div>

      {isCreateOpen && (
        <CreateUserModal
          onClose={() => setIsCreateOpen(false)}
          onCreated={fetchPlayerInfo}
        />
      )}

      {isStatsOpen && (
        <StatisticsModal
          status={props.status}
          onClose={() => setIsStatsOpen(false)}
        />
      )}

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  )
}
