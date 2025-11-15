
export interface Hook {
  hookText: string;
  hookScore: number;
  justification: string;
}

export type SongStructure = 'Viral Short Form' | 'Standard Pop' | 'Folk / Inspirational' | 'Lofi / Instrumental';

export interface EmotionalPoint {
  name: string;
  intensity: number;
}

export interface Lyrics {
    intro: string;
    verse1: string;
    prechorus1: string;
    chorus1: string;
    verse2: string;
    prechorus2: string;
    chorus2: string;
    bridge: string;
    outro: string;
    [key: string]: string;
}

export interface SongData {
  concept: string;
  hooks: Hook[];
  selectedHook: Hook | null;
  structure: SongStructure;
  emotionalCurve: EmotionalPoint[];
  lyrics: Lyrics;
  melody: string;
  viralMoment: string;
  style: string;
}
