'use client';

import { Order } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GameIcon } from '../icons';
import { Bolt, Boxes } from 'lucide-react';

interface OrderCardProps {
  order: Order;
  isSelected: boolean;
  onClick: () => void;
}

export function OrderCard({ order, isSelected, onClick }: OrderCardProps) {
  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md hover:border-primary/50',
        isSelected ? 'border-accent ring-2 ring-accent' : 'border-border'
      )}
      onClick={onClick}
    >
      <CardHeader className="p-3">
        <div className="flex items-center gap-2">
            <GameIcon type={order.id} className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-base font-semibold">{order.name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        <div className="flex justify-end gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1 font-mono">
                <Boxes className="w-3 h-3" />
                <span>{order.cost.supplies}</span>
            </div>
            <div className="flex items-center gap-1 font-mono">
                <Bolt className="w-3 h-3" />
                <span>{order.cost.actionPoints}</span>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
