'use client';

import { Turn, OrderType } from '@/lib/types';
import { TurnRow } from './TurnRow';

interface TimelineProps {
  turns: Turn[];
  onPlaceOrder: (turnNumber: number) => void;
  selectedOrder: OrderType | null;
  frontId: string;
}

export function Timeline({ turns, onPlaceOrder, selectedOrder, frontId }: TimelineProps) {
  return (
    <div className="space-y-1">
      {turns.map((turn) => (
        <TurnRow
          key={`${frontId}-${turn.turnNumber}`}
          turn={turn}
          onPlaceOrder={onPlaceOrder}
          isSelected={!!selectedOrder}
        />
      ))}
    </div>
  );
}
