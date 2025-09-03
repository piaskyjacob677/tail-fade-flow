
export interface BetterPlay {
  _id: string;
  bettorName: string;
  bet: string;
  suggestionType: "fade";
  stats: string;
  record: string;
  percentage: number;
  userCount: number;
  title?: string;
}

export const playsOfTheDay: BetterPlay[] = [];
