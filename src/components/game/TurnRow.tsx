'use client';
import { Turn } from '@/lib/types';
import { cn } from '@/lib/utils';
import { EventCard } from './EventCard';
import { GameIcon } from '../icons';
import { PlusCircle } from 'lucide-react';
import { ORDERS } from '@/lib/game-data';

interface TurnRowProps {
  turn: Turn;
  onPlaceOrder: (turnNumber: number) => void;
  isSelected: boolean;
}

export function TurnRow({ turn, onPlaceOrder, isSelected }: TurnRowProps) {
    
  const placedOrderInfo = turn.placedOrder ? ORDERS.find(o => o.id === turn.placedOrder!.orderId) : null;

  return (
    <div
      className={cn(
        'grid grid-cols-12 gap-4 items-center border rounded-lg p-2 transition-colors',
        isSelected && !turn.placedOrder ? 'hover:border-primary/50 bg-primary/5 cursor-pointer' : '',
      )}
      onClick={() => isSelected && onPlaceOrder(turn.turnNumber)}
    >
        <div className="col-span-1 flex items-center gap-2">
            <span className="text-sm font-bold text-muted-foreground w-8 text-center">{turn.turnNumber}</span>
        </div>

        <div className="col-span-8 flex flex-wrap items-center gap-2 min-h-[30px]">
            {turn.events.length > 0 ? (
            turn.events.map((event) => <EventCard key={event.id} event={event} />)
            ) : (
            <p className="text-xs text-muted-foreground/50">No events predicted.</p>
            )}
        </div>
      
        <div className="col-span-3 flex items-center justify-center p-2 rounded-md bg-muted/30 min-h-[30px]">
            {placedOrderInfo ? (
            <div className="flex items-center gap-2 text-sm">
                <GameIcon type={placedOrderInfo.id} className="h-4 w-4" />
                <span className="font-semibold">{placedOrderInfo.name}</span>
            </div>
            ) : (
            <div className={cn(
                "flex items-center gap-2 text-sm text-muted-foreground/60",
                isSelected && "text-primary/80 font-medium"
                )}>
                <PlusCircle className="h-4 w-4"/>
                <span>Place Order</span>
            </div>
            )}
        </div>
    </div>
  );
}
