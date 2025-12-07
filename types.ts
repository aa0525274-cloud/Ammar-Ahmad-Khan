export interface Activity {
  time: string;
  activity: string;
  location: string;
  description: string;
  type: 'food' | 'sightseeing' | 'adventure' | 'relax' | 'transport';
}

export interface DayPlan {
  day: number;
  theme: string;
  activities: Activity[];
}

export interface Itinerary {
  destination: string;
  tripName: string;
  days: DayPlan[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
  groundingSources?: GroundingChunk[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: any;
  };
}

export enum ViewState {
  HOME = 'HOME',
  PLANNER = 'PLANNER',
  ADVISOR = 'ADVISOR',
}