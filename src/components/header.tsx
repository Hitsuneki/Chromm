'use client';

import Link from 'next/link';
import { Gamepad2, Shield, Boxes, BrainCircuit, Waves, Timer, Zap, PauseCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useGame } from '@/contexts/GameContext';
import { Separator } from './ui/separator';

const StatDisplay = ({ icon: Icon, value, label }: { icon: React.ElementType, value: number, label: string }) => (
    <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold font-mono">{value}</span>
            <span className="text-xs text-muted-foreground ">{label}</span>
        </div>
    </div>
);


export default function AppHeader() {
  const { state } = useGame();
  const { playerStats, currentTurn } = state;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2">
            <Gamepad2 className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block text-lg">Temporal Command</span>
          </Link>
           <nav className="hidden md:flex items-center gap-4 text-sm">
            <Link
              href="/"
              className="transition-colors hover:text-foreground/80 text-foreground"
            >
              Endless Defense
            </Link>
            <Link
              href="/scenario"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              Scenario Puzzles
            </Link>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-4">
            <StatDisplay icon={Shield} value={playerStats.hp} label="HP" />
            <Separator orientation='vertical' className='h-6' />
            <StatDisplay icon={Boxes} value={playerStats.supplies} label="Supplies" />
            <Separator orientation='vertical' className='h-6' />
            <StatDisplay icon={BrainCircuit} value={playerStats.intel} label="Intel" />
             <Separator orientation='vertical' className='h-6' />
            <StatDisplay icon={Waves} value={currentTurn} label="Wave" />
        </div>

        <div className="flex items-center gap-2">
            <div className='hidden lg:flex items-center gap-2 text-sm font-mono border rounded-md p-2'>
                <Timer className='w-4 h-4 text-muted-foreground'/>
                <span>02:30</span>
            </div>
            <Button variant="outline" size="sm"><PauseCircle className='mr-2 h-4 w-4' /> Tactical Pause</Button>
            <Button variant="outline" size="sm"><Zap className='mr-2 h-4 w-4' /> Airstrike</Button>
        </div>
      </div>
    </header>
  );
}
