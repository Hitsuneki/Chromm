'use client';

import { PlayerStats, OrderType } from '@/lib/types';
import { StatsPanel } from './StatsPanel';
import { OrderPalette } from './OrderPalette';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '../ui/separator';

interface SidePanelProps {
  stats: PlayerStats;
  selectedOrder: OrderType | null;
  onSelectOrder: (orderId: OrderType | null) => void;
  onResolve: () => void;
  isResolving: boolean;
  turn: number;
}

export function SidePanel({
  stats,
  selectedOrder,
  onSelectOrder,
  onResolve,
  isResolving,
  turn,
}: SidePanelProps) {
  return (
    <Card className="sticky top-20">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Commander's HUD</CardTitle>
          <div className="text-sm font-medium text-muted-foreground">Turn: {turn}</div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <StatsPanel stats={stats} />
        <Separator />
        <OrderPalette selectedOrder={selectedOrder} onSelectOrder={onSelectOrder} />
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={onResolve}
          disabled={isResolving}
          size="lg"
        >
          {isResolving ? 'Resolving...' : 'Resolve Timeline'}
        </Button>
      </CardFooter>
    </Card>
  );
}
