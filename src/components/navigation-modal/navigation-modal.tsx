import React from 'react';

import { ModalCloseButton } from '../button/modal-close-button';
import { List } from '../list/list';
import { ListItem } from '../navigation/lists/type';
import { Rules } from '../../pages/main/main';
import titleImg from '../../assets/background/modal_title.png';
import footerImg from '../../assets/background/modal_footer.png';

import s from './navigation-modal.module.css';

type Props = {
  title: string,
  list: ListItem[] | null,
  setIsOpen: (arg0: boolean) => void,
  link: string,
  rulesDTO?: Rules,
}

export function NavigationModal({ title, list, setIsOpen, link, rulesDTO }: Props): JSX.Element {
  React.useEffect(() => {
    document.body.style.overflowY = 'hidden';
  }, []);

  const handleClose = React.useCallback(() => {
    document.body.style.overflowY = 'visible';

    setIsOpen(false);
  }, [setIsOpen]);

  return (
    <>
      <div className={s.darkBG} onClick={handleClose} />
      <div className={s.centered}>
        <div className={s.modal}>
          <div className={s.modalHeader}>
            <h5 className={s.heading}>{title}</h5>
            <img src={titleImg} width={480} className={s.titleImg}/>
          </div>

          {title === 'Правила' && rulesDTO && (
            <div className={s.rulesNotice}>
              <div>Актуальные правила:</div>
              <a href={rulesDTO.common.link} target='_blank' rel="noreferrer" style={{ color: 'goldenrod' }} download={rulesDTO.common.label}>
                {` Скачать ${rulesDTO.common.label}`}
              </a>
            </div>
          )}

          <div className={s.modalContent}>
            <List
              setIsOpen={setIsOpen}
              list={list}
              link={link}
            />
          </div>

          <div className={s.actionsContainer}>
            <ModalCloseButton text='Закрыть' onclick={handleClose} />
            <img src={footerImg} width={380} className={s.footerImg}/>
          </div>
        </div>
      </div>
    </>
  )
}