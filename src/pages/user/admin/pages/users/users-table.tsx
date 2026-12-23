import axios from 'axios';
import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import DataTable, { TableColumn } from 'react-data-table-component';

import { playersTable } from '../../../../../api/user';
import { renderStatusIcon, renderStatusIconFloat } from '../../../components/ui-kit/status';
import { renderAchivments, SelectForm, Statistic } from '../../../components/ui-kit';
import { getLocationNameById } from '../../../utils/get-location-name-by-id';
import { useAppSelector } from '../../../../../redux/hooks';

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

type Props = {
  status: string,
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

export function UsersTable(props: Props): JSX.Element {
  const [filterLocation, setFilterLocation] = React.useState<string | undefined>(undefined);
  const [nameQuery, setNameQuery] = React.useState<string>('');
  const [storePlayersData, setStorePlayersData] = React.useState<PlayersData[]>([]);
  const [playersData, setPlayersData] = React.useState<PlayersData[]>([]);
  const { allLocations } = useAppSelector((state) => state.appData);

  React.useEffect(() => {
    const fetchPlayerInfo = async () => {
      try {
        const response = await axios.get(playersTable);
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
          setPlayersData(() =>playersDataDTO);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      }
    }

    fetchPlayerInfo();
  }, []);

  React.useEffect(() => {
    const filteredData = storePlayersData.filter((player) => {
      const matchesLocation = !filterLocation || player.locationId === filterLocation;

      return matchesLocation && matchesSearch(player, nameQuery);
    });

    setPlayersData(filteredData);
  }, [filterLocation, nameQuery, storePlayersData])

  const renderUsersTable = React.useMemo(() => {
    const columns: TableColumn<PlayersData>[] = [
      { name: 'Ачивки', cell: (row: PlayersData) => renderAchivments(row.achivments), width: '50px' },
      { name: '№', selector: (row: PlayersData, index) => (index || 0) + 1, width: '40px' },
      { name: 'ФИО', selector: (row: PlayersData) => row.fullName, width: '200px' },
      { name: 'ВК', cell: (row: PlayersData) => <a href={row.vkLink} target='_blank' rel="noreferrer" style={{ color: '#d4b06a' }}>{row.vkLink}</a>, width: '200px' },
      { name: 'Персонаж', selector: (row: PlayersData) => row.char || '-', maxWidth: '200px' },
      { name: 'Роль', selector: (row: PlayersData) => row.role || '-', maxWidth: '200px' },
      { name: 'Локация', selector: (row: PlayersData) => getLocationNameById(Number(row.locationId)), width: '150px' },
      { name: 'Заявка', cell: (row: PlayersData) => renderStatusIcon(Boolean(row.request)), width: '50px' },
      { name: 'Фото', cell: (row: PlayersData) => renderStatusIconFloat(row.photo?.toString()), width: '50px' },
      { name: 'Взнос', cell: (row: PlayersData) => row.payment || renderStatusIcon(false), width: '50px' },
      { name: 'История', cell: (row: PlayersData) => <a href={row.story} target="_blank">{row.story ? 'Откр.' : renderStatusIcon(false)}</a>, width: '50px' },
    ];

    const data: PlayersData[] = playersData.map((p, i) => ({
      id: i,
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

    if (playersData.length > 0) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <DataTable columns={columns} data={data} theme='dark' customStyles={darkTheme}/>
        </div>
      )
    }

    return <div>Некого показывать</div>;
  }, [playersData, storePlayersData, filterLocation, nameQuery, allLocations]);

  const handleChangeFilter = React.useCallback((e: any) => {
    const { value } = e.target;
    setFilterLocation(value === '0' ? undefined : value);
  }, []);

  const handleNameSearch = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setNameQuery(e.target.value);
  }, []);

  const handleReset = React.useCallback(() => {
    setFilterLocation(undefined);
    setNameQuery('');
  }, []);

  const renderFilter = React.useMemo(() => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SelectForm
          label='Фильтр по локации'
          name='locationId'
          value={filterLocation || '0'}
          onSelectChange={handleChangeFilter}
          locationsList={allLocations}
          isAdmin={true}
        />
        <button style={{ marginTop: '-10px' }} onClick={handleReset}>Сброс фильтра</button>
      </div>
    )
  }, [filterLocation, allLocations, handleChangeFilter, handleReset]);

  const renderNameSearch = React.useMemo(() => {
    return (
      <div style={{ width: 'min(720px, 100%)', margin: '4px 0 12px' }}>
        <div style={{ color: '#e2cc96', fontSize: 15, marginBottom: 4 }}>Поиск по ФИО, ссылке ВК или vk id</div>
        <input
          name='playerSearch'
          type='text'
          value={nameQuery}
          onChange={handleNameSearch}
          style={{
            color: '#efe2c4',
            backgroundColor: 'rgba(8, 6, 5, 0.92)',
            width: '100%',
            boxSizing: 'border-box',
            fontSize: 20,
            fontFamily: 'Oswald',
            border: '1px solid rgba(168, 132, 70, 0.85)',
            padding: '4px 8px',
          }}
        />
      </div>
    );
  }, [nameQuery, handleNameSearch]);

  const renderBudgetStatistic = React.useMemo(() => {
    let sum = 0;
    storePlayersData.map((e: PlayersData) => {
      sum = sum + Number(e.payment);
    })

    return <Statistic label='Бюджет' value={sum.toString()} />;
  }, [storePlayersData]);

  const renderRequestStatistic = React.useMemo(() => {
    const requestAmount = storePlayersData.filter(p => p.request).length;
    const totalAmount = storePlayersData.length;

    return <Statistic label='Заявки' value={`${requestAmount}/${totalAmount}`} />;
  }, [storePlayersData]);

  const renderPhotoStatistic = React.useMemo(() => {
    const photoAmount = storePlayersData.filter(p => p.photo).length;
    const totalAmount = storePlayersData.length;

    return <Statistic label='Фотодопуск' value={`${photoAmount}/${totalAmount}`} />;
  }, [storePlayersData]);

  const renderQuestStatistic = React.useMemo(() => {
    const questAmount = storePlayersData.filter(p => p.story).length;
    const totalAmount = storePlayersData.length;

    return <Statistic label='Квенты' value={`${questAmount}/${totalAmount}`} />;
  }, [storePlayersData]);

  const renderPaymentStatistic = React.useMemo(() => {
    const paymentAmount = storePlayersData.filter(p => p.payment).length;
    const totalAmount = storePlayersData.length;

    return <Statistic label='Взносов' value={`${paymentAmount}/${totalAmount}`} />;
  }, [storePlayersData]);

  return (
    <>
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h3 style={{ color: '#efe2c4' }}>Список всех заявок</h3>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          {renderFilter}
          {props.status === 'ADMIN' && renderBudgetStatistic}
          {renderRequestStatistic}
          {renderPhotoStatistic}
          {props.status === 'ADMIN' && renderPaymentStatistic}
          {renderQuestStatistic}
        </div>

        {renderNameSearch}
        {renderUsersTable}
      </div>

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  )
}
