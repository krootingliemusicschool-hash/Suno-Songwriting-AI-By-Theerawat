
import { createContext } from 'react';
import type { SongData } from '../types';

interface SongContextType {
  songData: SongData;
  setSongData: React.Dispatch<React.SetStateAction<SongData>>;
}

export const SongContext = createContext<SongContextType | undefined>(undefined);
