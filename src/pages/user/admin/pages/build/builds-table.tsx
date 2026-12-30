import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import DataTable, { TableColumn } from 'react-data-table-component';

import { SelectForm, TableLoader } from '../../../components/ui-kit';
import { getLocationNameById } from '../../../utils/get-location-name-by-id';
import { api } from '../../../../../api/request';
import { buildingsTable } from '../../../../../api/buildings';
import { useAppSelector } from '../../../../../redux/hooks';
import filterResetIcon from '../../../../../assets/icons/filter-reset.png';
import editPlayerIcon from '../../../../../assets/icons/edit-player.png';
import addBuildingIcon from '../../../../../assets/icons/add-building.png';
import { BuildEditModal } from './build-edit-modal';
import { BuildCreateModal } from './build-create-modal';

import s from './builds-table.module.css';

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

export type BuildingsData = {
  rowId?: number,
  id?: number,
  name: string,
  type: string,
  buildingId?: string,
  fullName?: string,
  vkLink: string,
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

function matchesSearch(building: BuildingsData, query: string): boolean {
  const rawQuery = query.trim().toLowerCase();

  if (!rawQuery) {
    return true;
  }

  const normalizedQuery = normalizeSearch(query);
  const vkLink = (building.vkLink || '').toLowerCase();
  const screenName = normalizeSearch(vkLink);
  const vkId = String(building.id ?? '');

  return (building.name || '').toLowerCase().includes(rawQuery) ||
    (building.fullName || '').toLowerCase().includes(rawQuery) ||
    vkLink.includes(rawQuery) ||
    screenName.includes(normalizedQuery) ||
    vkId === normalizedQuery ||
    vkId === normalizedQuery.replace(/^id/, '');
}

function renderEditButton(building: BuildingsData, onEdit: (building: BuildingsData) => void): JSX.Element {
  return (
    <button
      type='button'
      aria-label='Редактировать'
      title='Редактировать'
      onClick={() => onEdit(building)}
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

function BuildingCard(props: {
  building: BuildingsData,
  onEdit: (building: BuildingsData) => void,
}): JSX.Element {
  const { building } = props;
  const locationName = getLocationNameById(Number(building.locationId));

  return (
    <article className={s.card}>
      <div className={s.cardHeader}>
        {renderEditButton(building, props.onEdit)}
        <div className={s.cardName}>{building.name || '—'}</div>
      </div>

      <div className={s.cardBody}>
        <div className={s.cardSide}>
          <div className={s.cardLabel}>Тип</div>
          <div>{building.type || '—'}</div>
          <div className={s.cardLabel}>Локация</div>
          <div>{locationName}</div>
        </div>

        <div className={s.cardDivider} />

        <div className={s.cardSide}>
          <div className={s.cardLabel}>Владелец:</div>
          <div>{building.fullName || '—'}</div>
          {building.vkLink
            ? <a className={s.cardLink} href={building.vkLink} target='_blank' rel='noreferrer'>{building.vkLink}</a>
            : <div>—</div>}
          <div className={s.cardId}>{building.id || '—'}</div>
        </div>
      </div>
    </article>
  );
}

export function BuildsTable(): JSX.Element {
  const [filterLocation, setFilterLocation] = React.useState<string | undefined>(undefined);
  const [filterType, setFilterType] = React.useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [storeBuildingsData, setStoreBuildingsData] = React.useState<BuildingsData[]>([]);
  const [buildingsData, setBuildingsData] = React.useState<BuildingsData[]>([]);
  const [tableWidth, setTableWidth] = React.useState<number | undefined>(undefined);
  const tableBoxRef = React.useRef<HTMLDivElement>(null);
  const [isNarrow, setIsNarrow] = React.useState(() => window.matchMedia('(max-width: 1330px)').matches);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [editingBuilding, setEditingBuilding] = React.useState<BuildingsData | undefined>(undefined);
  const [isCreateOpen, setIsCreateOpen] = React.useState<boolean>(false);
  const { allLocations, locations } = useAppSelector((state) => state.appData);

  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 1330px)');
    const handleChange = () => setIsNarrow(media.matches);

    handleChange();
    media.addEventListener('change', handleChange);

    return () => media.removeEventListener('change', handleChange);
  }, []);

  const fetchBuildingsInfo = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get(buildingsTable);
      const buildingsDataDTO: BuildingsData[] = response.data.map((p: any) => ({
        rowId: p.id,
        id: p.owner_id,
        name: p.name,
        type: p.building_type || '',
        buildingId: p.building_id?.toString() || '0',
        fullName: [p.last_name, p.first_name, p.mid_name].filter(Boolean).join(' '),
        vkLink: p.vk_link || '',
        locationId: p.location_id?.toString() || '',
      }));

      setStoreBuildingsData(buildingsDataDTO);
      setBuildingsData(buildingsDataDTO);
    } catch (err) {
      toast.error('Ошибка при получении данных');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchBuildingsInfo();
  }, [fetchBuildingsInfo]);

  React.useEffect(() => {
    const filteredData = storeBuildingsData.filter((building) => {
      const matchesLocation = !filterLocation || building.locationId === filterLocation;
      const matchesType = !filterType || (filterType === 'none' ? !building.type : building.type === filterType);

      return matchesLocation && matchesType && matchesSearch(building, searchQuery);
    });

    setBuildingsData(filteredData);
  }, [filterLocation, filterType, searchQuery, storeBuildingsData]);

  React.useLayoutEffect(() => {
    if (filterLocation || filterType || searchQuery.trim() || !tableBoxRef.current) {
      return;
    }

    const width = Math.round(tableBoxRef.current.getBoundingClientRect().width);

    if (width > 0) {
      setTableWidth(width);
    }
  }, [buildingsData, filterLocation, filterType, searchQuery]);

  const buildingTypes = React.useMemo(() => {
    return Array.from(new Set(storeBuildingsData.map((building) => building.type).filter(Boolean))).sort();
  }, [storeBuildingsData]);

  const hasUntyped = storeBuildingsData.some((building) => !building.type);

  const handleEdit = React.useCallback((building: BuildingsData) => {
    setEditingBuilding(building);
  }, []);

  const handleCloseEdit = React.useCallback(() => {
    setEditingBuilding(undefined);
  }, []);

  const renderTable = React.useMemo(() => {
    if (isLoading && storeBuildingsData.length === 0) {
      return <TableLoader />;
    }

    const columns: TableColumn<BuildingsData>[] = [
      { name: '', cell: (row: BuildingsData) => renderEditButton(row, handleEdit), width: '44px' },
      { name: 'id', selector: (row: BuildingsData) => row.id || '-', width: '110px' },
      { name: 'Название', selector: (row: BuildingsData) => row.name || '-', width: '160px' },
      { name: 'Тип', selector: (row: BuildingsData) => row.type || '-', width: '180px' },
      { name: 'Владелец', selector: (row: BuildingsData) => row.fullName || '-', width: '220px' },
      {
        name: 'ВК',
        cell: (row: BuildingsData) => row.vkLink
          ? <a href={row.vkLink} target='_blank' rel='noreferrer' style={{ color: '#d4b06a' }}>{row.vkLink}</a>
          : '-',
        width: '220px',
      },
      { name: 'Локация', selector: (row: BuildingsData) => getLocationNameById(Number(row.locationId)), width: '160px' },
    ];

    if (buildingsData.length > 0 && isNarrow) {
      return (
        <div className={s.cards}>
          {buildingsData.map((building) => (
            <BuildingCard key={building.rowId} building={building} onEdit={handleEdit} />
          ))}
        </div>
      );
    }

    if (buildingsData.length > 0) {
      return (
        <div ref={tableBoxRef} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <DataTable keyField='rowId' columns={columns} data={buildingsData} theme='dark' customStyles={darkTheme} />
        </div>
      );
    }

    return <div style={{ color: '#efe2c4', textAlign: 'center' }}>Нечего показывать</div>;
  }, [buildingsData, storeBuildingsData, allLocations, isNarrow, isLoading, handleEdit]);

  const handleChangeLocation = React.useCallback((e: any) => {
    const { value } = e.target;
    setFilterLocation(value === '0' ? undefined : value);
  }, []);

  const handleChangeType = React.useCallback((e: any) => {
    const { value } = e.target;
    setFilterType(value === '0' ? undefined : value);
  }, []);

  const handleSearch = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  const handleClearSearch = React.useCallback(() => {
    setSearchQuery('');
  }, []);

  const handleReset = React.useCallback(() => {
    setFilterLocation(undefined);
    setFilterType(undefined);
  }, []);

  const isFilterActive = Boolean(filterLocation || filterType);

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
          <div style={{ color: '#e2cc96', fontSize: 15, marginBottom: 4, lineHeight: 1.2, whiteSpace: 'normal' }}>
            Поиск по названию, ФИО владельца, vk_id, ссылке на ВК владельца
          </div>
          <div style={{ position: 'relative' }}>
            <input
              name='buildingSearch'
              type='text'
              value={searchQuery}
              onChange={handleSearch}
              style={{
                color: '#efe2c4',
                backgroundColor: 'rgba(8, 6, 5, 0.92)',
                width: '100%',
                height: 32,
                boxSizing: 'border-box',
                fontSize: 20,
                fontFamily: 'Oswald',
                border: '1px solid rgba(168, 132, 70, 0.85)',
                padding: searchQuery ? '4px 32px 4px 8px' : '4px 8px',
              }}
            />
            {searchQuery && (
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
          flexWrap: isNarrow ? 'wrap' : 'nowrap',
        }}>
          <div style={{ flex: isNarrow ? 1 : undefined, minWidth: 0 }}>
            <SelectForm
              label='Фильтр по локации'
              name='locationId'
              value={filterLocation || '0'}
              onSelectChange={handleChangeLocation}
              locationsList={locations}
              isAdmin={true}
              width={isNarrow ? '100%' : '220px'}
              compact={true}
            />
          </div>

          <div style={{ flex: isNarrow ? 1 : undefined, minWidth: 0 }}>
            <SelectForm
              label='Фильтр по типу'
              name='buildingType'
              value={filterType || '0'}
              onSelectChange={handleChangeType}
              width={isNarrow ? '100%' : '220px'}
              compact={true}
              options={(
                <>
                  <option value='0'>Все типы</option>
                  {buildingTypes.map((type) => <option value={type} key={type}>{type}</option>)}
                  {hasUntyped && <option value='none'>Без типа</option>}
                </>
              )}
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
  }, [
    searchQuery,
    handleSearch,
    handleClearSearch,
    filterLocation,
    filterType,
    allLocations,
    buildingTypes,
    hasUntyped,
    handleChangeLocation,
    handleChangeType,
    handleReset,
    isFilterActive,
    tableWidth,
    isNarrow,
  ]);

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
          <h3 style={{ color: '#efe2c4', textAlign: 'center' }}>Список всех строений</h3>
          {renderToolbar}
          <div className={s.actions}>
            <button
              type='button'
              className={s.actionButton}
              aria-label='Добавить строение'
              title='Добавить строение'
              onClick={() => setIsCreateOpen(true)}
            >
              <span
                className={s.actionIcon}
                style={{
                  WebkitMaskImage: `url(${addBuildingIcon})`,
                  maskImage: `url(${addBuildingIcon})`,
                }}
              />
              <span className={s.actionLabel}>Добавить строение</span>
            </button>
          </div>
          {renderTable}
        </div>
      </div>

      {editingBuilding && (
        <BuildEditModal
          building={editingBuilding}
          onClose={handleCloseEdit}
          onSaved={fetchBuildingsInfo}
        />
      )}

      {isCreateOpen && (
        <BuildCreateModal
          onClose={() => setIsCreateOpen(false)}
          onCreated={fetchBuildingsInfo}
        />
      )}

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  );
}
