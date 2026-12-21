export type TimedWord = {w: string; start: number; end: number};

export type IllustrationProps = {
  progress: number;
  accent: string;
  beatId?: string;
  words?: TimedWord[];
  sceneDur?: number;
  hits?: number[];
  syncFrame?: number | null;
};

export type VocalMood = 'surprised' | 'confused' | 'humming' | 'smiling' | 'neutral';

export type IllustrationComponent = React.FC<IllustrationProps>;
