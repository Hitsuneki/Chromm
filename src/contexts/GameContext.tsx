'use client';

import React, { createContext, useContext, useReducer, useState } from 'react';
import { produce } from 'immer';
import { GameState, OrderType, Turn } from '@/lib/types';
import { INITIAL_GAME_STATE, ORDERS } from '@/lib/game-data';
import { generateNewEvents, resolveTurn } from '@/lib/game-logic';
import { useToast } from '@/hooks/use-toast';

type GameAction =
  | { type: 'PLACE_ORDER'; payload: { frontId: string, turnNumber: number; orderId: OrderType } }
  | { type: 'RESOLVE_TURN' }
  | { type: 'INITIALIZE_GAME'; payload: GameState }
  | { type: 'RESTART_GAME' };

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'PLACE_ORDER':
      return produce(state, draft => {
        const order = ORDERS.find(o => o.id === action.payload.orderId);
        if (!order || draft.playerStats.actionPoints < order.cost.actionPoints || draft.playerStats.supplies < order.cost.supplies) {
          // Toast is handled in the context provider
          return;
        }

        const front = draft.fronts.find(f => f.id === action.payload.frontId);
        if (!front) return;

        const turn = front.timeline.find(t => t.turnNumber === action.payload.turnNumber);
        if (turn) {
          // Refund resources if an order is being replaced
          if (turn.placedOrder) {
            const oldOrder = ORDERS.find(o => o.id === turn.placedOrder!.orderId);
            if(oldOrder) {
              draft.playerStats.supplies += oldOrder.cost.supplies;
              draft.playerStats.actionPoints += oldOrder.cost.actionPoints;
            }
          }
          
          turn.placedOrder = { orderId: action.payload.orderId, turn: action.payload.turnNumber };
          draft.playerStats.supplies -= order.cost.supplies;
          draft.playerStats.actionPoints -= order.cost.actionPoints;
        }
      });

    case 'RESOLVE_TURN':
      return resolveTurn(state);

    case 'INITIALIZE_GAME':
        return action.payload;

    case 'RESTART_GAME':
      let freshState: GameState = JSON.parse(JSON.stringify(INITIAL_GAME_STATE));
      freshState.fronts.forEach(front => {
        if (front.id === 'front-1') { // Only populate first front for now
            front.timeline.forEach(turn => {
                 if (turn.turnNumber <= 3) { 
                    turn.events = generateNewEvents(turn.turnNumber);
                }
            })
        }
      });
      return freshState;

    default:
      return state;
  }
};

const initializeState = (initialState?: Partial<GameState>): GameState => {
    let state: GameState = {
        ...JSON.parse(JSON.stringify(INITIAL_GAME_STATE)),
        ...initialState,
    };
    state.fronts.forEach(front => {
        if (front.id === 'front-1' && front.timeline.every(t => t.events.length === 0)) {
             front.timeline.forEach(turn => {
                if (turn.turnNumber <= 3) {
                    turn.events = generateNewEvents(turn.turnNumber);
                }
             })
        }
    })
    return state;
}

interface GameContextProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  selectedOrder: OrderType | null;
  setSelectedOrder: (order: OrderType | null) => void;
  isResolving: boolean;
  handlePlaceOrder: (frontId: string, turnNumber: number) => void;
  handleResolveTimeline: () => void;
}

const GameContext = createContext<GameContextProps | undefined>(undefined);

export const GameProvider = ({ children, initialState }: { children: React.ReactNode, initialState?: Partial<GameState> }) => {
  const [state, dispatch] = useReducer(gameReducer, initializeState(initialState));
  const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const { toast } = useToast();

  const handlePlaceOrder = (frontId: string, turnNumber: number) => {
    if (selectedOrder) {
      const order = ORDERS.find(o => o.id === selectedOrder);
      if (order && state.playerStats.actionPoints >= order.cost.actionPoints && state.playerStats.supplies >= order.cost.supplies) {
        dispatch({ type: 'PLACE_ORDER', payload: { frontId, turnNumber, orderId: selectedOrder } });
        setSelectedOrder(null);
      } else {
        toast({
          variant: "destructive",
          title: "Cannot Place Order",
          description: "Not enough Action Points or Supplies.",
        });
      }
    }
  };

  const handleResolveTimeline = () => {
    setIsResolving(true);
    
    // Get message from before the state update
    const oldState = state;

    dispatch({ type: 'RESOLVE_TURN' });

    setTimeout(() => {
        setIsResolving(false);
        // The game logic itself will produce a message, but we can use the toast to show it
        // We look at the *old* state to get the message for the turn that just *was*
        const resolvedState = resolveTurn(oldState);
        toast({
            title: `Wave ${oldState.currentTurn} Resolved`,
            description: resolvedState.gameMessage,
        })
    }, 1000);
  };

  return (
    <GameContext.Provider value={{ state, dispatch, selectedOrder, setSelectedOrder, isResolving, handlePlaceOrder, handleResolveTimeline }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
