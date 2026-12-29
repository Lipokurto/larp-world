export const RECOMMENDATION_CATEGORIES = [
  { id: 'MELEE', label: 'Оружие ближнего боя (мягкое)' },
  { id: 'ARMOR', label: 'Защита' },
  { id: 'CLOTHES', label: 'Одежда' },
  { id: 'LEATHER', label: 'Кожа' },
  { id: 'SHOES', label: 'Обувь' },
  { id: 'LIGHT', label: 'Освещение' },
  { id: 'RANGED', label: 'Дальнее оружие' },
  { id: 'TRAINING', label: 'Места для тренеровок' },
  { id: 'TOURISM', label: 'Туристическое' },
  { id: 'MATERIALS', label: 'Материалы' },
  { id: 'OTHER', label: 'Другое' },
] as const;

export function recommendationCategoryLabel(category: string): string {
  return RECOMMENDATION_CATEGORIES.find((item) => item.id === category)?.label || category;
}

export function recommendationStatusLabel(status: string): string {
  if (status === 'DONE') {
    return 'Опубликовано';
  }

  if (status === 'REJECTED') {
    return 'Отклонено';
  }

  return 'Обрабатывается';
}
