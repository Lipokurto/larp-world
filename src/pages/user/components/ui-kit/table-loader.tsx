import s from './table-loader.module.css';

export function TableLoader(): JSX.Element {
  return (
    <div className={s.loader} role='status' aria-live='polite' aria-label='Загрузка'>
      <span className={s.spinner} />
      <span className={s.label}>Загрузка</span>
    </div>
  );
}
