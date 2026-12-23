import Tooltip from 'react-tooltip-lite';

import vkImage from './../../assets/icons/social/vk.png';
import ruStore from './../../assets/icons/social/ruStore.png';
import excelIcon from './../../assets/icons/social/excel.png';

import s from './main.module.scss';

export function SidePanel(): JSX.Element {
  return (
    <>
      <Tooltip
        content='Группа в Вконтакте'
        background='#1a1210'
        direction="bottom"
        tipContentClassName={s.side_panel}
      >
        <a href='https://vk.com/larpdarkage' target='_blank' rel="noreferrer">
          <img src={vkImage} alt="" width={32} height={32} />
        </a>
      </Tooltip>

      <Tooltip
        content='Наше приложение в RuStore'
        background='#1a1210'
        direction="bottom"
        tipContentClassName={s.side_panel}
      >
        <a href='https://apps.rustore.ru/app/com.darkapk03' target='_blank' rel="noreferrer">
          <img src={ruStore} alt="" width={32} height={32} />
        </a>
      </Tooltip>

      <Tooltip
        content='Таблица всех ролей'
        background='#1a1210'
        direction="bottom"
        tipContentClassName={s.side_panel}
      >
        <a href='https://docs.google.com/spreadsheets/d/10qtHRKDqcJN79-8Ef9Kjys25EFVoEp_bvDABDTudrRA/edit?usp=sharing' target='_blank' rel="noreferrer">
          <img src={excelIcon} alt="" width={32} height={32} />
        </a>
      </Tooltip>
    </>
  )
}
