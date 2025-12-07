'use client';

import { Turn, OrderType } from '@/lib/types';
import { TurnCard } from './TurnCard';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface TimelineProps {
  turns: Turn[];
  onPlaceOrder: (turnNumber: number) => void;
  selectedOrder: OrderType | null;
  isResolving: boolean;
  currentTurn: number;
}

export function Timeline({ turns, onPlaceOrder, selectedOrder, isResolving, currentTurn }: TimelineProps) {
  return (
    <div className="relative">
      <ScrollArea className="w-full whitespace-nowrap rounded-lg border">
        <div className="flex w-max space-x-4 p-4">
          {turns.map((turn) => (
            <TurnCard
              key={turn.turnNumber}
              turn={turn}
              onPlaceOrder={onPlaceOrder}
              isSelected={!!selectedOrder}
              isResolving={isResolving && turn.turnNumber === currentTurn}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
