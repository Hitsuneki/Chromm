export type EventType = 'Attack' | 'Supply' | 'Fog' | 'Ambush' | 'Chain';
export type OrderType = 'Defend' | 'Harvest' | 'Delay' | 'Scout' | 'Redirect';

export interface GameEvent {
  id: string;
  type: EventType;
  value: number;
  description: string;
  turn: number;
}

export interface Order {
  id: OrderType;
  name: string;
  description: string;
  cost: {
    actionPoints: number;
    supplies: number;
  };
}

export interface PlacedOrder {
  orderId: OrderType;
  turn: number;
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  supplies: number;
  intel: number;
  actionPoints: number;
  maxActionPoints: number;
  morale: number;
}

export interface Turn {
  turnNumber: number;
  events: GameEvent[];
  placedOrder: PlacedOrder | null;
}

export interface Front {
    id: string;
    name: string;
    timeline: Turn[];
}

export type WaveReport = {
  wave: number;
  messages: string[];
} | null;

export interface GameState {
  fronts: Front[];
  playerStats: PlayerStats;
  currentWave: number;
  gameOver: boolean;
  gameMessage: string;
  lastWaveReport: WaveReport;
}
