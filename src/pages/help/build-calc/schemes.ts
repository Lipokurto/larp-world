import benchImage from '../../../assets/stroyak/furn/bench_typ_a.png';
import benchQr from '../../../assets/stroyak/furn/Skameyka1500200500.gif';
import tableLongImage from '../../../assets/stroyak/furn/table_type_b.png';
import tableLongQr from '../../../assets/stroyak/furn/stol2000600750.gif';
import tableShortImage from '../../../assets/stroyak/furn/table_type_c.png';
import tableShortQr from '../../../assets/stroyak/furn/stol1500600750.gif';
import stoolImage from '../../../assets/stroyak/furn/taburet_Type_d.png';
import stoolQr from '../../../assets/stroyak/furn/taburet525600600.gif';
import bedImage from '../../../assets/stroyak/furn/bed20001000500.png';
import bedQr from '../../../assets/stroyak/furn/bed20001000500qr.gif';

import hedgehogImage from '../../../assets/stroyak/def/yoz_type_a.png';
import hedgehogQr from '../../../assets/stroyak/def/ej200015001500.gif';
import wallImage from '../../../assets/stroyak/def/wall_type_b.png';
import wallQr from '../../../assets/stroyak/def/stena200020001000.gif';
import gateImage from '../../../assets/stroyak/def/vorota300025002000.png';
import gateQr from '../../../assets/stroyak/def/VorotaGif.gif';
import towerImage from '../../../assets/stroyak/def/tower500015002000.png';
import towerQr from '../../../assets/stroyak/def/towerqr.gif';

import fireImage from '../../../assets/stroyak/camp/torch_type_a.png';
import fireQr from '../../../assets/stroyak/camp/Kostravishe20002000450.gif';
import weaponImage from '../../../assets/stroyak/camp/straite_type_b.png';
import weaponQr from '../../../assets/stroyak/camp/orujstoyka200020001000.gif';
import armorImage from '../../../assets/stroyak/camp/dosp_type_c.png';
import armorQr from '../../../assets/stroyak/camp/dospehsoyka200010001000.gif';
import toiletImage from '../../../assets/stroyak/camp/Tualet10007502000.png';
import toiletQr from '../../../assets/stroyak/camp/Tualet10007502000.gif';
import postImage from '../../../assets/stroyak/camp/stolb7507502000.png';
import postQr from '../../../assets/stroyak/camp/stolb7507502000.gif';
import trashImage from '../../../assets/stroyak/camp/musor750500500.png';
import trashQr from '../../../assets/stroyak/camp/musorka750500500qr.gif';

export const WOOD_SIZES = ['100*25*6000', '150*25*6000', '50*50*6000', '50*100*6000', '100*100*6000'];
export const BOARDS_PER_CUBE = [66, 44, 66, 33, 16];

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
  optimumBoards: number[],
  stuffCount: number,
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
    optimumBoards: [4, 0, 1, 0, 0],
    stuffCount: 4,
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
    optimumBoards: [3, 4, 2, 0, 0],
    stuffCount: 3,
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
    optimumBoards: [4, 4, 2, 0, 0],
    stuffCount: 4,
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
    optimumBoards: [1, 0, 1, 0, 0],
    stuffCount: 1,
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
    id: 'bed',
    category: 'Мебель',
    name: 'Кровать 2000*1000*500',
    image: bedImage,
    qr: bedQr,
    unitBoards: [0, 2, 0, 1, 0],
    optimumBoards: [0, 2, 0, 1, 0],
    stuffCount: 1,
    boards: [
      { label: '150*25*6000', count: 2 },
      { label: '50*100*6000', count: 1 },
    ],
    cuts: [
      { label: '150*25*1000', count: 8 },
      { label: '150*25*500', count: 8 },
      { label: '50*100*2000', count: 2 },
      { label: '50*100*900', count: 2 },
    ],
    rests: [
      { label: '50*100*200', count: 1 },
    ],
  },
  {
    id: 'hedgehog',
    category: 'Оборона',
    name: 'Еж тяжелый 2000*1500*1500',
    image: hedgehogImage,
    qr: hedgehogQr,
    unitBoards: [0, 0, 2, 0, 1],
    optimumBoards: [0, 0, 6, 0, 1],
    stuffCount: 3,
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
    optimumBoards: [4, 0, 3, 0, 0],
    stuffCount: 3,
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
    optimumBoards: [7, 0, 2, 2, 0],
    stuffCount: 1,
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
    id: 'tower',
    category: 'Оборона',
    name: 'Башня 5000*1500*2000',
    image: towerImage,
    qr: towerQr,
    unitBoards: [2, 2, 2, 5, 0],
    optimumBoards: [2, 2, 2, 5, 0],
    stuffCount: 1,
    boards: [
      { label: '100*25*6000', count: 2 },
      { label: '150*25*6000', count: 2 },
      { label: '50*50*6000', count: 2 },
      { label: '50*100*6000', count: 5 },
    ],
    cuts: [
      { label: '150*25*3000', count: 4 },
      { label: '50*100*5000', count: 4 },
      { label: '50*100*1000', count: 4 },
      { label: '50*100*1500', count: 4 },
      { label: '50*50*1500', count: 8 },
      { label: '100*25*1750', count: 4 },
      { label: '100*25*1000', count: 1 },
      { label: '100*25*1500', count: 1 },
    ],
    rests: [
      { label: '100*25*750', count: 1 },
      { label: '100*25*250', count: 1 },
    ],
  },
  {
    id: 'fire',
    category: 'Лагерь',
    name: 'Костровище 2000*2000*450',
    image: fireImage,
    qr: fireQr,
    unitBoards: [0, 4, 1, 0, 0],
    optimumBoards: [0, 4, 1, 0, 0],
    stuffCount: 1,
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
    optimumBoards: [3, 0, 0, 0, 0],
    stuffCount: 1,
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
    id: 'armor-stand',
    category: 'Лагерь',
    name: 'Доспешная стойка 2000*1000*1000',
    image: armorImage,
    qr: armorQr,
    unitBoards: [1, 0, 1, 0, 0],
    optimumBoards: [1, 0, 1, 0, 0],
    stuffCount: 1,
    boards: [
      { label: '100*25*6000', count: 1 },
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '100*25*1000', count: 5 },
      { label: '100*25*500', count: 2 },
      { label: '50*50*1000', count: 2 },
      { label: '50*50*500', count: 2 },
      { label: '50*50*2000', count: 1 },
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
    optimumBoards: [1, 1, 2, 0, 0],
    stuffCount: 1,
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
  {
    id: 'post',
    category: 'Лагерь',
    name: 'Столб 750*750*2000',
    image: postImage,
    qr: postQr,
    unitBoards: [0, 0, 1, 0, 0],
    optimumBoards: [0, 0, 1, 0, 0],
    stuffCount: 1,
    boards: [
      { label: '50*50*6000', count: 1 },
    ],
    cuts: [
      { label: '50*50*2000', count: 1 },
      { label: '50*50*1000', count: 4 },
    ],
    rests: [],
  },
  {
    id: 'trash',
    category: 'Лагерь',
    name: 'Мусорка 750*500*500',
    image: trashImage,
    qr: trashQr,
    unitBoards: [1, 0, 0, 0, 0],
    optimumBoards: [1, 0, 0, 0, 0],
    stuffCount: 1,
    boards: [
      { label: '150*25*6000', count: 1 },
    ],
    cuts: [
      { label: '100*25*750', count: 1 },
      { label: '100*50*500', count: 1 },
    ],
    rests: [],
  },
];

export function boardPrices(cubePrice: number): number[] {
  return BOARDS_PER_CUBE.map((count) => cubePrice / count);
}

export function schemePrice(boards: number[], prices: number[]): number {
  return boards.reduce((sum, count, index) => sum + count * prices[index], 0);
}

export function formatMoney(value: number): string {
  return value.toFixed(2);
}
