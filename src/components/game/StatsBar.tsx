'use client';

import { useGame } from '@/contexts/GameContext';
import { Separator } from '@/components/ui/separator';
import { Shield, Boxes, BrainCircuit, Waves } from 'lucide-react';

const StatDisplay = ({ icon: Icon, value, label }: { icon: React.ElementType, value: number, label: string }) => (
    <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold font-mono">{value}</span>
            <span className="text-xs text-muted-foreground ">{label}</span>
        </div>
    </div>
);

export function StatsBar() {
  const { state } = useGame();
  const { playerStats, currentTurn } = state;

  return (
    <div className="border-b border-border/40 bg-background/95">
        <div className="container flex h-14 max-w-screen-2xl items-center justify-center gap-4 md:gap-6">
            <StatDisplay icon={Shield} value={playerStats.hp} label="HP" />
            <Separator orientation='vertical' className='h-6' />
            <StatDisplay icon={Boxes} value={playerStats.supplies} label="Supplies" />
            <Separator orientation='vertical' className='h-6' />
            <StatDisplay icon={BrainCircuit} value={playerStats.intel} label="Intel" />
             <Separator orientation='vertical' className='h-6' />
            <StatDisplay icon={Waves} value={currentTurn} label="Wave" />
        </div>
    </div>
  );
}
