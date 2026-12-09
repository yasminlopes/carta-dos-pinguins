export interface Keepsake {
  note: string;
  drawing?: string;
  image?: string;
  alt?: string;
  cover?: boolean;
}

export interface Scrapbook {
  title: string;
  items: Keepsake[];
}

export interface Notice {
  key: string;
  ownerKey: string;
}

export type Shade = 'light' | 'dark';

export interface Letter {
  text: string;
  darkText?: string;
  photos: Record<string, string>;
  scenes: Record<string, string>;
  playlist: string;
  scrapbook?: Scrapbook;
  notice?: Notice;
}

export interface EncryptedLetter {
  salt: string;
  iv: string;
  data: string;
  hints: string[];
  dark: boolean;
}
