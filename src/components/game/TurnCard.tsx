'use client';
import { Turn } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { EventCard } from './EventCard';
import { GameIcon } from '../icons';
import { PlusCircle } from 'lucide-react';

interface TurnCardProps {
  turn: Turn;
  onPlaceOrder: (turnNumber: number) => void;
  isSelected: boolean;
  isResolving: boolean;
}

export function TurnCard({ turn, onPlaceOrder, isSelected, isResolving }: TurnCardProps) {
  return (
    <Card
      className={cn(
        'w-64 flex-shrink-0 transition-all duration-500',
        isResolving ? 'border-accent ring-2 ring-accent shadow-lg -translate-y-2' : 'border-border',
        isSelected && !turn.placedOrder ? 'hover:border-primary' : '',
        isSelected ? 'cursor-pointer' : 'cursor-default'
      )}
      onClick={() => isSelected && onPlaceOrder(turn.turnNumber)}
    >
      <CardHeader className="p-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">Turn {turn.turnNumber}</CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-0 min-h-[80px] space-y-2">
        {turn.events.length > 0 ? (
          turn.events.map((event) => <EventCard key={event.id} event={event} />)
        ) : (
          <p className="text-xs text-muted-foreground/70 text-center pt-4">No events predicted.</p>
        )}
      </CardContent>
      <CardFooter className="p-2 bg-muted/50 rounded-b-lg min-h-[50px] flex items-center justify-center">
        {turn.placedOrder ? (
          <div className="flex flex-col items-center text-center">
            <GameIcon type={turn.placedOrder.orderId} className="h-5 w-5 mb-1" />
            <span className="text-xs font-semibold">{turn.placedOrder.orderId}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center text-muted-foreground/50">
            <PlusCircle className="h-5 w-5 mb-1"/>
            <span className="text-xs">Place Order</span>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
