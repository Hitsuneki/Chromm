import type { Order, GameState, Turn } from './types';

export const ORDERS: Order[] = [
  {
    id: 'Defend',
    name: 'Defend',
    description: 'Reduce or nullify damage from attacks on that cell.',
    cost: { actionPoints: 1, supplies: 5 },
  },
  {
    id: 'Harvest',
    name: 'Harvest',
    description: 'Secure supplies from a convoy.',
    cost: { actionPoints: 1, supplies: 0 },
  },
  {
    id: 'Delay',
    name: 'Delay',
    description: 'Push an event 1 cell further into the future.',
    cost: { actionPoints: 1, supplies: 10 },
  },
  {
    id: 'Redirect',
    name: 'Redirect',
    description: 'Swap two events positions in time.',
    cost: { actionPoints: 2, supplies: 20 },
  },
    {
    id: 'Scout',
    name: 'Scout',
    description: 'Reveal hidden events.',
    cost: { actionPoints: 1, supplies: 5 },
  },
];

export const TIMELINE_LENGTH = 7;

const createInitialTimeline = (): Turn[] =>
  Array.from({ length: TIMELINE_LENGTH }, (_, i) => ({
    turnNumber: i + 1,
    events: [],
    placedOrder: null,
  }));


export const INITIAL_GAME_STATE: GameState = {
  fronts: [
    { id: 'front-1', name: 'Front 1', timeline: createInitialTimeline() },
    { id: 'front-2', name: 'Front 2', timeline: createInitialTimeline() },
    { id: 'front-3', name: 'Front 3', timeline: createInitialTimeline() },
  ],
  playerStats: {
    hp: 100,
    maxHp: 100,
    supplies: 50,
    intel: 20,
    actionPoints: 3,
    maxActionPoints: 3,
    morale: 100,
  },
  currentWave: 1,
  gameOver: false,
  gameMessage: 'The timeline is stable. Place your orders, Commander.',
  lastWaveReport: null,
};
