import React from 'react';
import DataTable, { TableColumn } from 'react-data-table-component';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { darkTheme } from '../admin/pages/users/users-table';
import { CaptainBuildCreateModal } from '../captain/captain-build-create-modal';
import { getLocationNameById } from '../utils/get-location-name-by-id';
import { buildingsTable, getBuildingsLimits } from '../../../api/buildings';
import { BuildingsData } from '../admin/pages/build/builds-table';
import { Statistic, TableLoader } from '../components/ui-kit';
import { useAppSelector } from '../../../redux/hooks';

import s from './regional-build.module.css';

type Props = {
  locationId: string,
}

type BuildingLimit = {
  buildingId: number,
  count: number,
}

function normalizeSearch(query: string): string {
  return query
    .trim()
    .toLowerCase()
    .replace(/^(https?:\/\/)+/, '')
    .replace(/^vk\.com\//, '')
    .replace(/\/$/, '');
}

function matchesSearch(building: BuildingsData, query: string): boolean {
  const rawQuery = query.trim().toLowerCase();

  if (!rawQuery) {
    return true;
  }

  const normalizedQuery = normalizeSearch(query);
  const vkLink = (building.vkLink || '').toLowerCase();
  const screenName = normalizeSearch(vkLink);
  const ownerId = String(building.id ?? '');

  return (building.name || '').toLowerCase().includes(rawQuery) ||
    (building.fullName || '').toLowerCase().includes(rawQuery) ||
    vkLink.includes(rawQuery) ||
    screenName.includes(normalizedQuery) ||
    ownerId === normalizedQuery ||
    ownerId === normalizedQuery.replace(/^id/, '');
}

function BuildingCard(props: { building: BuildingsData }): JSX.Element {
  const { building } = props;
  const locationName = getLocationNameById(Number(building.locationId));

  return (
    <article className={s.card}>
      <div className={s.cardHeader}>
        <div className={s.cardName}>{building.name || '—'}</div>
        <div className={s.cardId}>{building.id || '—'}</div>
      </div>

      <div className={s.cardBody}>
        <div className={s.cardSide}>
          <div className={s.cardLabel}>Тип</div>
          <div>{building.type || '—'}</div>
          <div className={s.cardLabel}>Локация</div>
          <div>{locationName || '—'}</div>
        </div>

        <div className={s.cardDivider} />

        <div className={s.cardSide}>
          <div className={s.cardLabel}>Владелец:</div>
          <div>{building.fullName || '—'}</div>
          {building.vkLink
            ? <a className={s.cardLink} href={building.vkLink} target='_blank' rel='noreferrer'>{building.vkLink}</a>
            : <div>—</div>}
        </div>
      </div>
    </article>
  );
}

export function RegionalBuild(props: Props): JSX.Element {
  const [storeBuildingsData, setStoreBuildingsData] = React.useState<BuildingsData[]>([]);
  const [buildingsLimits, setBuildingsLimits] = React.useState<BuildingLimit[]>([]);
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [tableWidth, setTableWidth] = React.useState<number | undefined>(undefined);
  const [isNarrow, setIsNarrow] = React.useState(() => window.matchMedia('(max-width: 1299px)').matches);
  const [isLoaded, setIsLoaded] = React.useState<boolean>(false);
  const tableBoxRef = React.useRef<HTMLDivElement>(null);
  const { buildings, allLocations } = useAppSelector((state) => state.appData);
  const accessToken = useAppSelector((state) => state.user.user?.accessToken || '');
  const [createOpen, setCreateOpen] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 1299px)');
    const handleChange = () => setIsNarrow(media.matches);

    handleChange();
    media.addEventListener('change', handleChange);

    return () => media.removeEventListener('change', handleChange);
  }, []);

  React.useEffect(() => {
    const fetchBuildingsInfo = async () => {
      try {
        const response = await axios.get(buildingsTable, { params: { location_id: props.locationId } });
        const buildingsDataDTO: BuildingsData[] = response.data
          .map((p: any) => ({
            rowId: p.id,
            id: p.owner_id,
            name: p.name,
            type: p.building_type || '',
            fullName: [p.last_name, p.first_name, p.mid_name].filter(Boolean).join(' '),
            vkLink: p.vk_link || '',
            locationId: p.location_id?.toString() || '',
          }));
        setStoreBuildingsData(buildingsDataDTO);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      } finally {
        setIsLoaded(true);
      }
    };

    const fetchBuildingsLimits = async () => {
      try {
        const response = await axios.get(getBuildingsLimits, { params: { location_id: props.locationId } });
        const buildingsLimitsDTO: BuildingLimit[] = response.data
          .map((p: any) => ({
            buildingId: p.building_id,
            count: p.count,
          }));
        setBuildingsLimits(buildingsLimitsDTO);
      } catch (err: any) {
        if (err?.response?.status !== 404) {
          toast.error('Ошибка при получении данных');
        }
      }
    };

    fetchBuildingsInfo();
    fetchBuildingsLimits();
  }, [props.locationId]);

  const buildingsData = React.useMemo(() => {
    return storeBuildingsData.filter((building) => matchesSearch(building, searchQuery));
  }, [storeBuildingsData, searchQuery]);

  React.useLayoutEffect(() => {
    if (isNarrow || searchQuery.trim() || !tableBoxRef.current) {
      return;
    }

    const width = Math.round(tableBoxRef.current.getBoundingClientRect().width);

    if (width > 0) {
      setTableWidth(width);
    }
  }, [buildingsData, searchQuery, isNarrow, allLocations]);

  const columns: TableColumn<BuildingsData>[] = [
    { name: 'id', selector: (row: BuildingsData) => row.id || '-', width: '110px' },
    { name: 'Название', selector: (row: BuildingsData) => row.name || '-', width: '160px' },
    { name: 'Тип', selector: (row: BuildingsData) => row.type || '-', width: '160px' },
    { name: 'Владелец', selector: (row: BuildingsData) => row.fullName || '-', width: '240px' },
    {
      name: 'ВК',
      cell: (row: BuildingsData) => row.vkLink
        ? <a href={row.vkLink} target='_blank' rel='noreferrer' style={{ color: '#d4b06a' }}>{row.vkLink}</a>
        : '-',
      width: '220px',
    },
    { name: 'Локация', selector: (row: BuildingsData) => getLocationNameById(Number(row.locationId)) || '-', width: '160px' },
  ];

  return (
    <div className={s.page}>
      <button type='button' className={s.createButton} onClick={() => setCreateOpen(true)}>
        Создать строение
      </button>

      {buildingsLimits.length > 0 && (
        <div className={s.limits}>
          <div className={s.limitsTitle}>Лимиты строений вашей команды:</div>
          <div className={s.limitsRow}>
            {buildingsLimits.map((limit) => (
              <Statistic
                key={limit.buildingId}
                label={buildings.find((item) => limit.buildingId === item.id)?.type || ''}
                value={limit.count.toString()}
              />
            ))}
          </div>
        </div>
      )}

      {!isLoaded && <TableLoader />}

      {isLoaded && storeBuildingsData.length === 0 && (
        <div className={s.emptyBlock}>
          <div>В вашей команде нет строений</div>
        </div>
      )}

      {storeBuildingsData.length > 0 && (
        <div
          className={`${s.box} ${isNarrow ? s.boxNarrow : ''}`}
          style={!isNarrow && tableWidth ? { width: `${tableWidth}px` } : undefined}
        >
          <h3 className={s.title}>Строения команды</h3>
          <div className={s.search}>
            <div className={s.searchLabel}>Поиск по названию, ФИО владельца, ссылке ВК или id</div>
            <div className={s.searchField}>
              <input
                name='buildingSearch'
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

          {buildingsData.length > 0 && isNarrow && (
            <div className={s.cards}>
              {buildingsData.map((building) => (
                <BuildingCard key={building.rowId || building.name} building={building} />
              ))}
            </div>
          )}

          {buildingsData.length > 0 && !isNarrow && (
            <div ref={tableBoxRef}>
              <DataTable keyField='rowId' columns={columns} data={buildingsData} theme='dark' customStyles={darkTheme} />
            </div>
          )}

          {buildingsData.length === 0 && <div className={s.empty}>Нечего показывать</div>}
        </div>
      )}

      {createOpen && (
        <CaptainBuildCreateModal
          accessToken={accessToken}
          locationId={props.locationId}
          onClose={() => setCreateOpen(false)}
        />
      )}

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </div>
  );
}
