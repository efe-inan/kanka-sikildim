export type GameId =
  | 'kim-daha-olasidir'
  | 'kategori-bombasi'
  | 'casus'
  | 'yasakli-kelime'
  | 'iki-dogru-bir-yalan'
  | 'ben-hic-yapmadim'
  | 'dogruluk-cesaret'
  | 'yakin-kelime';

export interface Player {
  id: string;
  name: string;
}

export type PenaltyMode = 'alcohol' | 'sober' | 'off';

export type TableTheme = 'club' | 'bordeaux' | 'daylight';

export interface AppSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  penaltyMode: PenaltyMode;
  tableTheme: TableTheme;
}

export interface CategoryMeta {
  id: string;
  name: string;
  description: string;
  isSpicy?: boolean;
  isNsfw?: boolean;
}

export interface GameMeta {
  id: GameId;
  number: string;
  title: string;
  shortDesc: string;
  minPlayers: number;
  maxPlayers?: number;
  howToPlay: string[];
  penaltyHint: string;
  categories: CategoryMeta[];
}

export type PenaltyTag = 'görev' | 'itiraf' | 'taklit' | 'mesaj' | 'sosyal';

export interface PenaltyCard {
  id: string;
  text: string;
  tag: PenaltyTag;
}

export interface PenaltyPayload {
  receiptNo: number;
  targetName?: string;
  mode: 'alcohol' | 'sober';
  drinkAmount?: number;
  drinkUnit?: 'yudum' | 'shot';
  drinkText?: string;
  card?: PenaltyCard;
}

export interface CustomCard {
  id: string;
  primary: string;
  secondary?: string;
  forbidden?: string[];
}

export interface CustomDeck {
  id: string;
  gameId: GameId;
  name: string;
  cards: CustomCard[];
}
