export type Item = {
  value: string,
  error?: string,
}

export type CharacterHistoryItem = {
  gameYear: number,
  charName: string,
  role: string,
  locationId: number | null,
  playerRequest: boolean,
  payment: string,
  photoCheck: string,
  story: string,
}

export type UserData = {
  lastName: Item,
  firstName: Item,
  middleName: Item,
  charName: Item,
  role: Item,
  locationId: Item,
  playerRequest: boolean,
  payment: string,
  photoCheck: string,
  status: string,
  story: string,
  achivments: Item[],
  characterHistory?: CharacterHistoryItem[],
}
