'use client';

import Link from 'next/link';
import { Gamepad2, PauseCircle, Timer, Zap, ChevronLeft } from 'lucide-react';
import { Button } from './ui/button';
import { useGame } from '@/contexts/GameContext';
import { Separator } from './ui/separator';

export default function AppHeader() {
  const { state } = useGame();
  const { playerStats, currentTurn } = state;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" passHref>
            <Button variant="outline" size="icon">
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Back</span>
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
             <Gamepad2 className="h-6 w-6 text-primary" />
             <span className="font-bold sm:inline-block text-lg">Temporal Command</span>
          </div>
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
