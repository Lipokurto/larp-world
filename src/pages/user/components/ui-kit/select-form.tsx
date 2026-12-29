import React from 'react';
import ContentLoader from 'react-content-loader'

import { getLocationNameById } from '../../utils/get-location-name-by-id';
import { LocationItem } from '../../../../redux/app-data-slice';
import { useAppSelector } from '../../../../redux/hooks';

import s from './input-form.module.scss'

function Options(props: {
    locationList: LocationItem[],
    isAdmin?: boolean,
  }): JSX.Element {
  const { locationList, isAdmin } = props;
  const { currentGameYear } = useAppSelector((state) => state.appData);

  const camps = locationList.filter(p => p.type === 'CAMP');
  const city = locationList.filter(p => p.type === 'CITY');
  const bands = locationList.filter(p => p.type === 'BAND');
  const secrets = locationList.filter(p => p.type === 'SECRET');
  const gameYear = currentGameYear || locationList[0]?.game_year;
  const cityLabel = gameYear && gameYear >= 2027 ? 'Город Эфес' : 'Город Айзенбург';

  return (
    <>
      <option disabled value='0' hidden>Выберите локацию</option>
      <optgroup label="Военные лагеря">
        {camps.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
      </optgroup>

      <optgroup label={cityLabel}>
        {city.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
      </optgroup>

      {bands.length > 0 && (
        <optgroup label="Отряды">
          {bands.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
        </optgroup>
      )}

      {isAdmin && (
        <optgroup label="Скрытые локации">
          {secrets.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
        </optgroup>
      )}
    </>
  )
}

type Props = {
  label: string,
  name: string,
  value: string,
  locationsList?: LocationItem[],
  isLoading?: boolean,
  disabled?: boolean,
  onSelectChange?: (item: any) => void,
  error?: string,
  isAdmin?: boolean,
  options?: JSX.Element,
  width?: string,
  compact?: boolean,
  wide?: boolean,
}

export function SelectForm(props: Props): JSX.Element {
  const locationName = props.locationsList
    ? getLocationNameById(Number(props.value))
    : props.value;

  const renderContent = React.useMemo(() => {
    if (props.isLoading) {
      return (
        <ContentLoader
          speed={1}
          width={180}
          height={25}
          backgroundColor="#000000"
          foregroundColor="#a39329"
        >
          <rect x="0" y="0" rx="5" ry="5" width="180" height="25" />
        </ContentLoader>
      );
    }

    if (props.disabled) {
      return (
        <div className={s.inputOff} style={props.width ? { width: props.width } : undefined}>
          {locationName}
        </div>
      );
    }

    return (
      <select
        name={props.name}
        className={s.inputOn}
        style={props.width ? { width: props.width } : undefined}
        value={props.value}
        onChange={props.onSelectChange}
        disabled={props.disabled}
        placeholder='Выберите локацию'
      >
        {props.options || (props.locationsList
          ? <Options locationList={props.locationsList} isAdmin={props.isAdmin} />
          : null)}
      </select>
    );
  }, [props, locationName]);

  return (
    <div
      className={props.wide ? `${s.container} ${s.wide}` : s.container}
      style={props.compact || props.width ? {
        width: props.width,
        height: 'auto',
        margin: props.compact ? 0 : undefined,
        padding: props.compact ? 0 : undefined,
      } : undefined}
    >
      <div className={s.label}>{props.label}</div>
      {renderContent}
    </div>
  );
}