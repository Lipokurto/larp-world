import { Link } from 'react-router-dom';
import Tooltip from 'react-tooltip-lite';

import { Rules } from './type';
import rulesIcon from '../../assets/icons/social/commonPdfIcon.png';
import battleIcon from '../../assets/icons/social/battlePdfIcon.png';
import voteIcon from '../../assets/icons/social/votePdfIcon.png';
import roleGridIcon from '../../assets/icons/social/role-grid.png';

import s from './main.module.scss';

type Props = {
  rulesDTO: Rules,
  isLoading: boolean,
}

type RuleButtonProps = {
  href: string,
  icon: string,
  label: string,
}

function RuleButton({ href, icon, label }: RuleButtonProps): JSX.Element {
  const isEnabled = Boolean(href);

  const iconNode = (
    <img
      src={icon}
      alt={label}
      className={isEnabled ? s.ruleIcon : s.ruleIconDisabled}
    />
  );

  return (
    <Tooltip
      content={label}
      background='#1a1210'
      direction="bottom"
      tipContentClassName={s.side_panel}
    >
      {isEnabled ? (
        <a
          href={href}
          target='_blank'
          rel="noreferrer"
          download={label}
          className={s.ruleLink}
        >
          {iconNode}
        </a>
      ) : (
        <span className={s.ruleLinkDisabled} aria-disabled="true">
          {iconNode}
        </span>
      )}
    </Tooltip>
  )
}

export function RulesPanel({ rulesDTO, isLoading }: Props): JSX.Element {
  return (
    <div className={s.rulesPanel}>
      <div className={s.rulesTitle}>Правила и роли</div>
      <div className={s.rulesIcons}>
        {isLoading ? (
          <div className={s.rulesLoader} role='status' aria-live='polite' aria-label='Загрузка'>
            <span className={s.rulesSpinner} />
          </div>
        ) : (
          <>
            <RuleButton
              href={rulesDTO.common.link}
              icon={rulesIcon}
              label={rulesDTO.common.label || 'Общие правила'}
            />
            <RuleButton
              href={rulesDTO.battle.link}
              icon={battleIcon}
              label={rulesDTO.battle.label || 'Боевые ивенты'}
            />
            <RuleButton
              href={rulesDTO.vote.link}
              icon={voteIcon}
              label={rulesDTO.vote.label || 'Политика'}
            />
          </>
        )}
        <Tooltip
          content='Сетка ролей'
          background='#1a1210'
          direction="bottom"
          tipContentClassName={s.side_panel}
        >
          <Link to='/player/roles' aria-label='Сетка ролей' className={s.ruleLink}>
            <img src={roleGridIcon} alt='Сетка ролей' className={`${s.ruleIcon} ${s.roleGridIcon}`} />
          </Link>
        </Tooltip>
      </div>
    </div>
  )
}
