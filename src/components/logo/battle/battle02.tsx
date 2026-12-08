import secondCircle from '../../../assets/second_circle.svg';

import s from './battle.module.css';

export function Battle02(): JSX.Element {
  return (
    <div className={s.battle__effect}>
      <img src={secondCircle} alt='second_circle' className={s.second_circle}/>
    </div>
  )
}