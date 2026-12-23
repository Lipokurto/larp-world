import React from 'react';

import {
  DiffTime, PayLimits, payLimits,
  standardDiff,
} from '../../components/chapter/timer/timer';

import s from './registry.module.css';

export function PayTimer(): JSX.Element {
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [diffTime, setDiff] = React.useState<DiffTime>(standardDiff);
  const [currentTimeInterval, setCurrentTimeInterval] = React.useState<PayLimits | undefined>(payLimits[0]);

  React.useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    const timeItemId = setInterval(() => {
      setCurrentTimeInterval(currentTimeInterval);
    }, 1000);

    return () => {
      clearInterval(intervalId);
      clearInterval(timeItemId);
    };
  }, [currentTimeInterval]);

  React.useEffect(() => {
    const currentInterval = payLimits.find(item => {
      const timeDifference = item.timeLimit.getTime() - currentTime.getTime();

      const remainingTime = {
        days: Math.floor(timeDifference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((timeDifference % (1000 * 60)) / 1000),
      };

      if (remainingTime.days >= 0 && remainingTime.hours >= 0 && remainingTime.minutes >= 0 && remainingTime.seconds >= 0) {
        setDiff(remainingTime);
        return remainingTime;
      }
    });

    setCurrentTimeInterval(currentInterval);
  }, [currentTime, currentTimeInterval]);

  const renderPrice = React.useMemo(() => {
    return (
      <div className={s.timerNote}>ОЖИДАЙТЕ ОБНОВЛЕНИЯ</div>
    );
  }, []);

  return (
    <div className={s.timer}>
      <div className={s.timerLabel}>Текущий взнос действителен еще:</div>
      <div className={s.timerValue}>{`${diffTime.days} д. ${diffTime.hours} ч. ${diffTime.minutes} м.`}</div>

      {renderPrice}

      <div className={s.timerNote}>
        <div>Игротехи сдают 50% взноса.</div>
        <div>Переносить взносы разрешается до 13 сентября 2026 г.</div>
      </div>
    </div>
  );
}
