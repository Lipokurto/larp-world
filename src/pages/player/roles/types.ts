export type Difficulty = 'easy' | 'medium' | 'hard' | 'none';

export type RoleGridRole = {
  id: number,
  name: string,
  combat: Difficulty,
  social: Difficulty,
  intrigue: Difficulty,
  occupied: number,
  limit: number,
};

export type RoleGridBuilding = {
  id: number,
  name: string,
  occupied: number,
  limit: number,
};

export type RoleGridIntendant = {
  vkId: string,
  name: string,
};

export type RoleGridSection = {
  id: number,
  kind: 'street' | 'dungeon' | 'band',
  title: string,
  description: string | null,
  mechanics: string | null,
  details: string | null,
  intendantLabel: string,
  hasBuildings: boolean,
  intendant: RoleGridIntendant | null,
  roles: RoleGridRole[],
  buildings: RoleGridBuilding[],
};

export type RoleGrid = {
  gameYear: number,
  cityTitle: string,
  intro: string,
  bandsTitle: string,
  bandsIntro: string,
  sections: RoleGridSection[],
};

export type RegionalOption = {
  vkId: string,
  name: string,
};
