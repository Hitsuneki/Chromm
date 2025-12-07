'use client';

import { GameContainer } from '@/components/game/GameContainer';
import { GameProvider } from '@/contexts/GameContext';

export default function Home() {
  return (
    <GameProvider>
      <GameContainer />
    </GameProvider>
  );
}
