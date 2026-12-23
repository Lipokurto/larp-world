import { useAppSelector } from '../../../redux/hooks';

export function getLocationNameById(id: number): string {
  const { allLocations } = useAppSelector((state) => state.appData);

  return allLocations.find(p => p.id === id)?.name || '-';
}
