'use client';

import { GameContainer } from '@/components/game/GameContainer';
import { GameProvider } from '@/contexts/GameContext';
import { ScenarioGenerator } from '@/components/game/ScenarioGenerator';

export default function Home() {
  return (
    <GameProvider>
      <ScenarioGenerator />
    </GameProvider>
  );
}
