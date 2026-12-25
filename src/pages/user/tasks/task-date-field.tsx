import React from 'react';
import ReactDOM from 'react-dom';

import s from './task-date-field.module.css';

const MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

type Props = {
  value: string,
  onChange: (value: string) => void,
};

type CalendarDay = {
  iso: string,
  day: number,
  outside: boolean,
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function toDisplay(value: string): string {
  const [year, month, day] = value.split('-');

  if (!year || !month || !day) {
    return '';
  }

  return `${day}.${month}.${year}`;
}

function parseDisplay(value: string): string | null {
  const match = value.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);

  if (!match) {
    return null;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return toIso(year, month, day);
}

function maskDate(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);

  if (digits.length <= 2) {
    return digits;
  }

  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  }

  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
}

function monthDays(year: number, month: number): CalendarDay[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const cells: CalendarDay[] = [];

  for (let index = 0; index < 42; index += 1) {
    const dayNumber = index - startOffset + 1;

    if (dayNumber < 1) {
      const day = daysInPrev + dayNumber;
      const date = new Date(year, month - 1, day);
      cells.push({
        iso: toIso(date.getFullYear(), date.getMonth() + 1, day),
        day,
        outside: true,
      });
    } else if (dayNumber > daysInMonth) {
      const day = dayNumber - daysInMonth;
      const date = new Date(year, month + 1, day);
      cells.push({
        iso: toIso(date.getFullYear(), date.getMonth() + 1, day),
        day,
        outside: true,
      });
    } else {
      cells.push({
        iso: toIso(year, month + 1, dayNumber),
        day: dayNumber,
        outside: false,
      });
    }
  }

  return cells;
}

export function TaskDateField(props: Props): JSX.Element {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const calendarRef = React.useRef<HTMLDivElement | null>(null);
  const [text, setText] = React.useState<string>(toDisplay(props.value));
  const [open, setOpen] = React.useState<boolean>(false);
  const [view, setView] = React.useState<Date>(() => {
    const parsed = props.value ? new Date(`${props.value}T00:00:00`) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  });
  const [position, setPosition] = React.useState({ top: 0, left: 0, width: 280 });

  React.useEffect(() => {
    setText(toDisplay(props.value));
  }, [props.value]);

  const updatePosition = React.useCallback(() => {
    const rect = inputRef.current?.getBoundingClientRect();

    if (!rect) {
      return;
    }

    const width = Math.max(rect.width, 280);
    const estimatedHeight = 320;
    const openUp = rect.bottom + estimatedHeight > window.innerHeight && rect.top > estimatedHeight;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);

    setPosition({
      top: openUp ? rect.top - estimatedHeight - 4 : rect.bottom + 4,
      left,
      width,
    });
  }, []);

  React.useEffect(() => {
    if (!open) {
      return undefined;
    }

    updatePosition();

    const handlePointer = (event: MouseEvent) => {
      const target = event.target as Node;

      if (rootRef.current?.contains(target) || calendarRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, updatePosition]);

  const commitText = React.useCallback(() => {
    const next = text.trim();

    if (!next) {
      props.onChange('');
      setText('');
      return;
    }

    const parsed = parseDisplay(next);

    if (!parsed) {
      setText(toDisplay(props.value));
      return;
    }

    props.onChange(parsed);
    setText(toDisplay(parsed));
  }, [props, text]);

  const selectDate = React.useCallback((iso: string) => {
    props.onChange(iso);
    setText(toDisplay(iso));
    setOpen(false);
  }, [props]);

  const todayIso = toIso(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
  const days = monthDays(view.getFullYear(), view.getMonth());

  return (
    <div className={s.field} ref={rootRef}>
      <input
        ref={inputRef}
        className={s.input}
        value={text}
        placeholder='ДД.ММ.ГГГГ'
        inputMode='numeric'
        autoComplete='off'
        onFocus={() => {
          const parsed = props.value ? new Date(`${props.value}T00:00:00`) : new Date();
          setView(Number.isNaN(parsed.getTime()) ? new Date() : parsed);
          setOpen(true);
        }}
        onChange={(event) => setText(maskDate(event.target.value))}
        onBlur={commitText}
      />
      <button
        type='button'
        className={s.toggle}
        aria-label='Открыть календарь'
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (open) {
            setOpen(false);
            return;
          }

          const parsed = props.value ? new Date(`${props.value}T00:00:00`) : new Date();
          setView(Number.isNaN(parsed.getTime()) ? new Date() : parsed);
          setOpen(true);
          inputRef.current?.focus();
        }}
      >
        ▦
      </button>
      {open && ReactDOM.createPortal(
        <div
          ref={calendarRef}
          className={s.calendar}
          style={{ top: position.top, left: position.left, width: position.width }}
          role='dialog'
          aria-label='Календарь'
        >
          <div className={s.calendarHead}>
            <button
              type='button'
              className={s.nav}
              aria-label='Предыдущий месяц'
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setView((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
            >
              ‹
            </button>
            <div className={s.month}>{MONTHS[view.getMonth()]} {view.getFullYear()}</div>
            <button
              type='button'
              className={s.nav}
              aria-label='Следующий месяц'
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setView((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
            >
              ›
            </button>
          </div>
          <div className={s.weekdays}>
            {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className={s.days}>
            {days.map((item) => (
              <button
                key={item.iso}
                type='button'
                className={[
                  s.day,
                  item.outside ? s.outside : '',
                  item.iso === props.value ? s.selected : '',
                  item.iso === todayIso ? s.today : '',
                ].filter(Boolean).join(' ')}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectDate(item.iso)}
              >
                {item.day}
              </button>
            ))}
          </div>
          <div className={s.calendarActions}>
            <button
              type='button'
              className={s.action}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectDate(todayIso)}
            >
              Сегодня
            </button>
            <button
              type='button'
              className={s.action}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                props.onChange('');
                setText('');
                setOpen(false);
              }}
            >
              Очистить
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
