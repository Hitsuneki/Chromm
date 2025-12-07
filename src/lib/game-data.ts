import type { Order, GameState } from './types';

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

export const INITIAL_GAME_STATE: GameState = {
  timeline: Array.from({ length: 8 }, (_, i) => ({
    turnNumber: i + 1,
    events: [],
    placedOrder: null,
  })),
  playerStats: {
    hp: 100,
    maxHp: 100,
    supplies: 50,
    intel: 20,
    actionPoints: 3,
    maxActionPoints: 3,
    morale: 100,
  },
  currentTurn: 1,
  gameOver: false,
  gameMessage: 'The timeline is stable. Place your orders, Commander.',
};

export const TIMELINE_LENGTH = 8;
