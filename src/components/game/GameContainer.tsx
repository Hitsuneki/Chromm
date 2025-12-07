'use client';

import { useState, useEffect, useReducer } from 'react';
import { produce } from 'immer';
import { Timeline } from './Timeline';
import { SidePanel } from './SidePanel';
import { GameState, OrderType } from '@/lib/types';
import { INITIAL_GAME_STATE, ORDERS } from '@/lib/game-data';
import { generateNewEvents, resolveTurn } from '@/lib/game-logic';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '../ui/button';

type GameAction =
  | { type: 'PLACE_ORDER'; payload: { turnNumber: number; orderId: OrderType } }
  | { type: 'RESOLVE_TURN' }
  | { type: 'INITIALIZE_GAME'; payload: GameState }
  | { type: 'RESTART_GAME' };

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'PLACE_ORDER':
      return produce(state, draft => {
        const order = ORDERS.find(o => o.id === action.payload.orderId);
        if (!order || draft.playerStats.actionPoints < order.cost.actionPoints || draft.playerStats.supplies < order.cost.supplies) {
          return;
        }
        
        const turn = draft.timeline.find(t => t.turnNumber === action.payload.turnNumber);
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
      let freshState = JSON.parse(JSON.stringify(INITIAL_GAME_STATE));
      freshState.timeline.forEach((turn: any) => {
        if (turn.turnNumber <= 4) { // Populate first 4 turns
            turn.events = generateNewEvents(turn.turnNumber);
        }
      });
      return freshState;

    default:
      return state;
  }
};


const initializeState = (initialState?: Partial<GameState>) => {
    let state: GameState = {
        ...JSON.parse(JSON.stringify(INITIAL_GAME_STATE)),
        ...initialState,
    };
    state.timeline.forEach(turn => {
        if (turn.events.length === 0 && turn.turnNumber <= 4) { // Populate first 4 turns if empty
            turn.events = generateNewEvents(turn.turnNumber);
        }
    });
    return state;
}

export function GameContainer({ initialState }: { initialState?: Partial<GameState> }) {
  const [state, dispatch] = useReducer(gameReducer, initializeState(initialState));
  const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const { toast } = useToast();

  const handlePlaceOrder = (turnNumber: number) => {
    if (selectedOrder) {
      const order = ORDERS.find(o => o.id === selectedOrder);
      if (order && state.playerStats.actionPoints >= order.cost.actionPoints && state.playerStats.supplies >= order.cost.supplies) {
        dispatch({ type: 'PLACE_ORDER', payload: { turnNumber, orderId: selectedOrder } });
        setSelectedOrder(null);
      } else {
        toast({
          variant: "destructive",
          title: "Cannot Place Order",
          description: "Not enough Action Points or Supplies.",
        })
      }
    }
  };

  const handleResolveTimeline = () => {
    setIsResolving(true);
    const turnMessage = state.gameMessage;
    
    dispatch({ type: 'RESOLVE_TURN' });

    setTimeout(() => {
        setIsResolving(false);
        toast({
            title: `Turn ${state.currentTurn - 1} Resolved`,
            description: turnMessage,
        })
    }, 1000);
  };
  
  const handleRestart = () => {
    dispatch({type: 'RESTART_GAME'});
    setIsResolving(false);
    setSelectedOrder(null);
  }

  if (state.gameOver) {
    return (
        <Card className="w-full max-w-2xl mx-auto my-10 text-center">
            <CardHeader>
                <CardTitle className="text-3xl text-destructive">Game Over</CardTitle>
                <CardDescription>{state.gameMessage}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="mb-4">You survived until Turn {state.currentTurn}.</p>
                <Button onClick={handleRestart}>Play Again</Button>
            </CardContent>
        </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-3">
        <Timeline
          turns={state.timeline}
          onPlaceOrder={handlePlaceOrder}
          selectedOrder={selectedOrder}
          isResolving={isResolving}
          currentTurn={state.currentTurn}
        />
      </div>
      <div className="lg:col-span-1">
        <SidePanel
          stats={state.playerStats}
          selectedOrder={selectedOrder}
          onSelectOrder={setSelectedOrder}
          onResolve={handleResolveTimeline}
          isResolving={isResolving}
          turn={state.currentTurn}
        />
      </div>
    </div>
  );
}
