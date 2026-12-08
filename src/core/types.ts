export interface Notice {
  key: string;
  ownerKey: string;
}

export interface Letter {
  text: string;
  photos: Record<string, string>;
  scenes: Record<string, string>;
  playlist: string;
  notice?: Notice;
}

export interface EncryptedLetter {
  salt: string;
  iv: string;
  data: string;
  hints: string[];
}
