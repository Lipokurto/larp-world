import React from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { getLocationNameById } from '../utils/get-location-name-by-id';
import { buildingsTable, getBuildingsLimits } from '../../../api/buildings';
import { BuildingsData } from '../admin/pages/build/builds-table';
import { Statistic, TableLoader } from '../components/ui-kit';
import { useAppSelector } from '../../../redux/hooks';
import { CaptainBuildCreateModal } from './captain-build-create-modal';

import s from './captain-build.module.css';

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

  return (building.name || '').toLowerCase().includes(rawQuery) ||
    (building.fullName || '').toLowerCase().includes(rawQuery) ||
    vkLink.includes(rawQuery) ||
    screenName.includes(normalizedQuery);
}

function BuildingCard(props: { building: BuildingsData }): JSX.Element {
  const { building } = props;
  const locationName = getLocationNameById(Number(building.locationId));

  return (
    <article className={s.card}>
      <div className={s.cardName}>{building.name || '—'}</div>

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
        </div>
      </div>
    </article>
  );
}

export function CaptainBuild(props: Props): JSX.Element {
  const [buildingsData, setBuildingsData] = React.useState<BuildingsData[]>([]);
  const [buildingsLimits, setBuildingsLimits] = React.useState<BuildingLimit[]>([]);
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [isLoaded, setIsLoaded] = React.useState<boolean>(false);
  const { buildings } = useAppSelector((state) => state.appData);
  const accessToken = useAppSelector((state) => state.user.user?.accessToken || '');
  const [createOpen, setCreateOpen] = React.useState(false);

  React.useEffect(() => {
    const fetchBuildingsInfo = async () => {
      try {
        const response = await axios.get(buildingsTable, { params: { location_id: props.locationId } });
        const buildingsDataDTO: BuildingsData[] = response.data
          .map((p: any) => ({
            rowId: p.id,
            name: p.name,
            type: p.building_type || '',
            fullName: [p.last_name, p.first_name, p.mid_name].filter(Boolean).join(' '),
            vkLink: p.vk_link || '',
            locationId: p.location_id?.toString() || '',
          }));
        setBuildingsData(buildingsDataDTO);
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

  const visibleBuildings = buildingsData.filter((building) => matchesSearch(building, searchQuery));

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

      {isLoaded && buildingsData.length === 0 && (
        <div className={s.emptyBlock}>
          <div>В вашей команде нет строений</div>
        </div>
      )}

      {buildingsData.length > 0 && (
        <>
          <h3 className={s.title}>Строения команды</h3>
          <div className={s.search}>
            <div className={s.searchLabel}>Поиск по названию, ФИО владельца или ссылке ВК владельца</div>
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

          {visibleBuildings.length === 0 && <div className={s.empty}>Нечего показывать</div>}

          <div className={s.cards}>
            {visibleBuildings.map((building) => (
              <BuildingCard key={building.rowId || building.name} building={building} />
            ))}
          </div>
        </>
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
