export interface Letter {
  text: string;
  photos: Record<string, string>;
  scenes: Record<string, string>;
  playlist: string;
}

export interface EncryptedLetter {
  salt: string;
  iv: string;
  data: string;
  hints: string[];
}
