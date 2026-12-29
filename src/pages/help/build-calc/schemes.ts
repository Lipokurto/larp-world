import benchImage from '../../../assets/stroyak/furn/bench_typ_a.png';
import benchQr from '../../../assets/stroyak/furn/Skameyka1500200500.gif';
import tableLongImage from '../../../assets/stroyak/furn/table_type_b.png';
import tableLongQr from '../../../assets/stroyak/furn/stol2000600750.gif';
import tableShortImage from '../../../assets/stroyak/furn/table_type_c.png';
import tableShortQr from '../../../assets/stroyak/furn/stol1500600750.gif';
import stoolImage from '../../../assets/stroyak/furn/taburet_Type_d.png';
import stoolQr from '../../../assets/stroyak/furn/taburet525600600.gif';

import hedgehogImage from '../../../assets/stroyak/def/yoz_type_a.png';
import hedgehogQr from '../../../assets/stroyak/def/ej200015001500.gif';
import wallImage from '../../../assets/stroyak/def/wall_type_b.png';
import wallQr from '../../../assets/stroyak/def/stena200020001000.gif';
import gateImage from '../../../assets/stroyak/def/vorota300025002000.png';
import gateQr from '../../../assets/stroyak/def/VorotaGif.gif';

import fireImage from '../../../assets/stroyak/camp/torch_type_a.png';
import fireQr from '../../../assets/stroyak/camp/Kostravishe20002000450.gif';
import weaponImage from '../../../assets/stroyak/camp/straite_type_b.png';
import weaponQr from '../../../assets/stroyak/camp/orujstoyka200020001000.gif';
import toiletImage from '../../../assets/stroyak/camp/Tualet10007502000.png';
import toiletQr from '../../../assets/stroyak/camp/Tualet10007502000.gif';

export const WOOD_SIZES = ['100*25*6000', '150*25*6000', '50*50*6000', '50*100*6000', '100*100*6000'];
export const BAR_50_PER_CUBE = 67;
export const BOARDS_PER_CUBE = [66, 44, BAR_50_PER_CUBE, 33, 16];
const BOARDS_125_PER_CUBE = 53;

export type SchemeLine = {
  label: string,
  count: number,
};

export type Scheme = {
  id: string,
  category: string,
  name: string,
  image: string,
  qr: string,
  unitBoards: number[],
  boards: SchemeLine[],
  cuts: SchemeLine[],
  rests: SchemeLine[],
};

export const SCHEME_CATEGORIES = ['Мебель', 'Оборона', 'Лагерь'];

export const SCHEMES: Scheme[] = [
  {
    id: 'bench',
    category: 'Мебель',
    name: 'Скамейка 1500*200*500',
    image: benchImage,
    qr: benchQr,
    unitBoards: [1, 0, 1, 0, 0],
    boards: [
      { label: '100*25*6000', count: 1 },
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '100*25*1500', count: 2 },
      { label: '100*25*300', count: 3 },
      { label: '100*25*500', count: 4 },
      { label: '50*50*200', count: 2 },
      { label: '50*50*500', count: 2 },
    ],
    rests: [
      { label: '25*25*100', count: 1 },
      { label: '50*50*4600', count: 1 },
    ],
  },
  {
    id: 'table-2000',
    category: 'Мебель',
    name: 'Стол 2000*600*750',
    image: tableLongImage,
    qr: tableLongQr,
    unitBoards: [1, 2, 1, 0, 0],
    boards: [
      { label: '150*25*6000', count: 2 },
      { label: '100*25*6000', count: 1 },
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '150*25*2000', count: 4 },
      { label: '100*25*750', count: 4 },
      { label: '100*25*500', count: 3 },
      { label: '50*50*750', count: 2 },
      { label: '50*50*500', count: 2 },
    ],
    rests: [
      { label: '150*25*4000', count: 1 },
      { label: '100*25*1500', count: 1 },
      { label: '50*50*3500', count: 1 },
    ],
  },
  {
    id: 'table-1500',
    category: 'Мебель',
    name: 'Стол 1500*600*750',
    image: tableShortImage,
    qr: tableShortQr,
    unitBoards: [1, 1, 1, 0, 0],
    boards: [
      { label: '150*25*6000', count: 1 },
      { label: '100*25*6000', count: 1 },
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '150*25*1500', count: 4 },
      { label: '100*25*750', count: 4 },
      { label: '100*25*500', count: 3 },
      { label: '50*50*750', count: 2 },
      { label: '50*50*500', count: 2 },
    ],
    rests: [
      { label: '100*25*1500', count: 1 },
      { label: '50*50*3500', count: 1 },
    ],
  },
  {
    id: 'stool',
    category: 'Мебель',
    name: 'Табурет 525*600*600',
    image: stoolImage,
    qr: stoolQr,
    unitBoards: [1, 0, 1, 0, 0],
    boards: [
      { label: '100*25*6000', count: 1 },
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '100*25*500', count: 4 },
      { label: '100*25*600', count: 6 },
      { label: '50*50*500', count: 12 },
    ],
    rests: [
      { label: '100*25*400', count: 1 },
    ],
  },
  {
    id: 'hedgehog',
    category: 'Оборона',
    name: 'Еж тяжелый 2000*1500*1500',
    image: hedgehogImage,
    qr: hedgehogQr,
    unitBoards: [0, 0, 2, 0, 1],
    boards: [
      { label: '100*100*6000', count: 1 },
      { label: '50*50*6000', count: 2 },
    ],
    cuts: [
      { label: '100*100*2000', count: 1 },
      { label: '50*50*1500', count: 8 },
    ],
    rests: [
      { label: '100*100*4000', count: 1 },
    ],
  },
  {
    id: 'wall',
    category: 'Оборона',
    name: 'Стена 2000*2000*1000',
    image: wallImage,
    qr: wallQr,
    unitBoards: [2, 0, 1, 0, 0],
    boards: [
      { label: '100*25*6000', count: 2 },
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '100*25*2000', count: 3 },
      { label: '100*25*1000', count: 2 },
      { label: '50*50*2000', count: 2 },
      { label: '50*50*1000', count: 2 },
    ],
    rests: [
      { label: '100*25*4000', count: 1 },
    ],
  },
  {
    id: 'gate',
    category: 'Оборона',
    name: 'Ворота 3000*2500*2000',
    image: gateImage,
    qr: gateQr,
    unitBoards: [7, 0, 2, 2, 0],
    boards: [
      { label: '100*25*6000', count: 7 },
      { label: '50*50*6000', count: 2 },
      { label: '50*100*6000', count: 2 },
    ],
    cuts: [
      { label: '100*25*1000', count: 2 },
      { label: '100*25*1500', count: 8 },
      { label: '100*25*2000', count: 4 },
      { label: '100*25*2500', count: 4 },
      { label: '100*25*2750', count: 2 },
      { label: '50*50*2000', count: 4 },
      { label: '50*50*1500', count: 2 },
      { label: '50*100*5000', count: 1 },
      { label: '50*100*3000', count: 2 },
      { label: '50*100*500', count: 4 },
    ],
    rests: [
      { label: '50*50*1000', count: 1 },
      { label: '50*50*500', count: 1 },
    ],
  },
  {
    id: 'fire',
    category: 'Лагерь',
    name: 'Костровище 2000*2000*450',
    image: fireImage,
    qr: fireQr,
    unitBoards: [0, 4, 1, 0, 0],
    boards: [
      { label: '150*25*6000', count: 4 },
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '150*25*2000', count: 12 },
      { label: '50*50*500', count: 4 },
    ],
    rests: [
      { label: '50*50*4000', count: 1 },
    ],
  },
  {
    id: 'weapon-stand',
    category: 'Лагерь',
    name: 'Оружейная стойка 2000*2000*1000',
    image: weaponImage,
    qr: weaponQr,
    unitBoards: [3, 0, 0, 0, 0],
    boards: [
      { label: '100*25*6000', count: 3 },
    ],
    cuts: [
      { label: '100*25*2000', count: 7 },
      { label: '100*25*1000', count: 4 },
    ],
    rests: [],
  },
  {
    id: 'toilet',
    category: 'Лагерь',
    name: 'Туалет 1000*750*2000',
    image: toiletImage,
    qr: toiletQr,
    unitBoards: [1, 1, 2, 0, 0],
    boards: [
      { label: '100*25*6000', count: 1 },
      { label: '150*25*6000', count: 1 },
      { label: '50*50*6000', count: 2 },
    ],
    cuts: [
      { label: '100*25*1000', count: 1 },
      { label: '100*25*750', count: 4 },
      { label: '100*25*625', count: 2 },
      { label: '100*25*250', count: 1 },
      { label: '100*25*200', count: 1 },
      { label: '150*25*750', count: 4 },
      { label: '150*25*250', count: 1 },
      { label: '150*25*200', count: 1 },
      { label: '150*25*850', count: 3 },
      { label: '50*50*2000', count: 4 },
      { label: '50*50*1000', count: 4 },
    ],
    rests: [
      { label: '100*25*300', count: 1 },
      { label: '150*25*1700', count: 1 },
    ],
  },
];

export function boardPrices(cubePrice: number): number[] {
  return BOARDS_PER_CUBE.map((count) => cubePrice / count);
}

export type BoardPriceRow = {
  size: string,
  price: number,
};

export function boardPriceRows(cubePrice: number): BoardPriceRow[] {
  const prices = boardPrices(cubePrice);

  return [
    ...WOOD_SIZES.map((size, index) => ({ size, price: prices[index] })),
    { size: '100*25*3000', price: prices[0] / 2 },
    { size: '125*25*3000', price: (cubePrice / BOARDS_125_PER_CUBE) / 2 },
    { size: '50*50*3000', price: prices[2] / 2 },
  ];
}

export function schemePrice(boards: number[], prices: number[]): number {
  return boards.reduce((sum, count, index) => sum + count * prices[index], 0);
}

export function formatMoney(value: number): string {
  return value.toFixed(2);
}
