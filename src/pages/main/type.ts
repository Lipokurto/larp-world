export type BandItem = {
  image: string,
  status: StatusBand,
  title: string,
  capitan: string,
  description: string,
  contact: string,
};

export enum StatusBand {
  free = 'Банда',
  hired = 'Наемники',
  order = 'Орден',
  inquisitors = 'Инквизиция',
  unknown = 'Неизвесно',
}

export type Link = {
  id: number,
  name: string,
  link: string,
  page: string,
}

export type RuleItem = {
  label: string,
  link: string,
  icon: string,
}

export type Rules = {
  common: RuleItem,
  battle: RuleItem,
  vote: RuleItem,
}

export type VKResponse = {
  session: Session,
  status: string,
}

export type User = {
  accessToken: string,
  deviceId?: string,
  expiresAt?: number,
  href: string,
  id: string,
  refreshToken?: string,
  // VK did not answer the last refresh, so the token may already be spent. Only the user may send it again.
  refreshPaused?: boolean,
}

export type Session = {
  access_token: string,
  expire: number,
  secret: string,
  sig: string,
  user: User,
}