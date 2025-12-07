'use client';

import { GameEvent } from '@/lib/types';
import { GameIcon } from '../icons';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface EventCardProps {
  event: GameEvent;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'flex items-center gap-2 rounded-md p-2 text-sm',
              event.type === 'Attack' ? 'bg-destructive/10 text-destructive-foreground' : 'bg-secondary'
            )}
          >
            <GameIcon
              type={event.type}
              className={cn(
                'h-5 w-5 shrink-0',
                event.type === 'Attack' ? 'text-destructive' : 'text-primary'
              )}
            />
            <span className="font-semibold flex-1 truncate">{event.type}</span>
            <span className="font-mono text-xs">{event.value}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{event.description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
