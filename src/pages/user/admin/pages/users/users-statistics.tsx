import React from 'react';
import toast, { Toaster } from 'react-hot-toast';

import { api } from '../../../../../api/request';
import { playersTable } from '../../../../../api/user';
import { Statistic } from '../../../components/ui-kit';

type PlayerStatistic = {
  request: boolean,
  photo: string,
  payment: string,
  story?: string,
}

type Props = {
  status: string,
}

export function UsersStatistics(props: Props): JSX.Element {
  const [players, setPlayers] = React.useState<PlayerStatistic[]>([]);

  React.useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const response = await api.get(playersTable);
        const playersDTO: PlayerStatistic[] = response.data
          .filter((player: { status: string }) => player.status !== 'ADMIN')
          .map((player: {
            player_request: boolean,
            photo_check: string,
            payment: string,
            story_link?: string,
          }) => ({
            request: player.player_request,
            photo: player.photo_check,
            payment: player.payment,
            story: player.story_link,
          }));

        setPlayers(playersDTO);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      }
    }

    fetchPlayers();
  }, []);

  const budget = players.reduce((sum, player) => sum + Number(player.payment), 0);
  const requestAmount = players.filter(player => player.request).length;
  const photoAmount = players.filter(player => player.photo).length;
  const paymentAmount = players.filter(player => player.payment).length;
  const questAmount = players.filter(player => player.story).length;
  const totalAmount = players.length;

  return (
    <>
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h3 style={{ color: '#efe2c4' }}>Статистика</h3>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          {props.status === 'ADMIN' && <Statistic label='Бюджет' value={budget.toString()} />}
          <Statistic label='Заявки' value={`${requestAmount}/${totalAmount}`} />
          <Statistic label='Фотодопуск' value={`${photoAmount}/${totalAmount}`} />
          {props.status === 'ADMIN' && <Statistic label='Взносов' value={`${paymentAmount}/${totalAmount}`} />}
          <Statistic label='Квенты' value={`${questAmount}/${totalAmount}`} />
        </div>
      </div>

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  )
}
