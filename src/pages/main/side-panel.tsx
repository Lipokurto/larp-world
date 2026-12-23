import Tooltip from 'react-tooltip-lite';

import vkImage from './../../assets/icons/social/vk.png';
import ruStore from './../../assets/icons/social/ruStore.png';

import excelIcon from './../../assets/icons/social/excel.png';
import { Rules } from './main';
import rulesIcon from '../../assets/icons/social/commonPdfIcon.png';
import battleIcon from '../../assets/icons/social/battlePdfIcon.png';
import voteIcon from '../../assets/icons/social/votePdfIcon.png';

import s from './main.module.scss';

type Props = {
  rulesDTO: Rules,
}

export function SidePanel({ rulesDTO }: Props): JSX.Element {
  return (
    <>
      <Tooltip
        content='Группа в Вконтакте'
        background='wheat'
        direction="bottom"
        tipContentClassName={s.side_panel}
      >
        <a href='https://vk.com/larpdarkage' target='_blank' rel="noreferrer" style={{ color: 'goldenrod' }}>
          <img src={vkImage} alt="" width={30} />
        </a>
      </Tooltip>

      <Tooltip
        content='Наше приложение в RuStore'
        background='wheat'
        direction="bottom"
        tipContentClassName={s.side_panel}
      >
        <a href='https://apps.rustore.ru/app/com.darkapk03' target='_blank' rel="noreferrer" style={{ color: 'goldenrod' }}>
          <img src={ruStore} alt="" width={30} />
        </a>
      </Tooltip>

      {rulesDTO.common.link && (
        <Tooltip
          content={rulesDTO.common.label}
          background='wheat'
          direction="bottom"
          tipContentClassName={s.side_panel}
        >
          <a href={rulesDTO.common.link} target='_blank' rel="noreferrer" style={{ color: 'goldenrod' }} download={rulesDTO.common.label}>
            <img src={rulesIcon} alt="" width={30} />
          </a>
        </Tooltip>
      )}

      {rulesDTO.battle.link && (
        <Tooltip
          content={rulesDTO.battle.label}
          background='wheat'
          direction="bottom"
          tipContentClassName={s.side_panel}
        >
          <a href={rulesDTO.battle.link} target='_blank' rel="noreferrer" style={{ color: 'goldenrod' }} download={rulesDTO.battle.label}>
            <img src={battleIcon} alt="" width={30} />
          </a>
        </Tooltip>
      )}

      {rulesDTO.vote.link && (
        <Tooltip
          content={rulesDTO.vote.label}
          background='wheat'
          direction="bottom"
          tipContentClassName={s.side_panel}
        >
          <a href={rulesDTO.vote.link} target='_blank' rel="noreferrer" style={{ color: 'goldenrod' }} download={rulesDTO.vote.label}>
            <img src={voteIcon} alt="" width={30} />
          </a>
        </Tooltip>
      )}

      <Tooltip
        content='Таблица всех ролей'
        background='wheat'
        direction="bottom"
        tipContentClassName={s.side_panel}
      >
        <a href='https://docs.google.com/spreadsheets/d/10qtHRKDqcJN79-8Ef9Kjys25EFVoEp_bvDABDTudrRA/edit?usp=sharing' target='_blank' rel="noreferrer" style={{ color: 'goldenrod' }}>
          <img src={excelIcon} alt="" width={30} />
        </a>
      </Tooltip>
    </>
  )
}