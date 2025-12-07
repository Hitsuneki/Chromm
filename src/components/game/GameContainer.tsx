'use client';

import { TimelineArea } from './TimelineArea';
import { SidePanel } from './SidePanel';
import { BottomBar } from './BottomBar';
import { useGame } from '@/contexts/GameContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import AppHeader from '../header';
import { StatsBar } from './StatsBar';
import type { GameState } from '@/lib/types';

export function GameContainer({ initialState }: { initialState?: Partial<GameState> }) {
  const { state, dispatch } = useGame();

  const handleRestart = () => {
    dispatch({ type: 'RESTART_GAME' });
  };
  
  if (state.gameOver) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <AppHeader />
        <main className="flex-1 flex items-center justify-center p-4">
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
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <AppHeader />
      <StatsBar />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 overflow-hidden">
        <div className="lg:col-span-2 h-full flex flex-col">
          <TimelineArea />
        </div>
        <div className="lg:col-span-1 h-full flex flex-col">
          <SidePanel />
        </div>
      </main>
      <BottomBar />
    </div>
  );
}
