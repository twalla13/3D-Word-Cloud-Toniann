export interface WordWeight {
  word: string;
  weight: number;
}

export type AppStatus = 'idle' | 'loading' | 'success' | 'error';

export const MAX_WORDS = 60;
