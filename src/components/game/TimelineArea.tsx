'use client';

import { useState } from 'react';
import { useGame } from '@/contexts/GameContext';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Timeline } from './Timeline';

export function TimelineArea() {
  const { state, handlePlaceOrder, selectedOrder } = useGame();
  const { fronts } = state;
  const [activeTab, setActiveTab] = useState(fronts[0]?.id || 'front-1');

  return (
    <Card className="h-full flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full">
        <TabsList className="m-4 self-start">
          {fronts.map((front) => (
            <TabsTrigger key={front.id} value={front.id}>
              {front.name}
            </TabsTrigger>
          ))}
        </TabsList>
        <CardContent className="flex-1 overflow-auto p-4 pt-0">
          {fronts.map((front) => (
            <TabsContent key={front.id} value={front.id} className="h-full mt-0">
              <Timeline
                turns={front.timeline}
                onPlaceOrder={(turnNumber) => handlePlaceOrder(front.id, turnNumber)}
                selectedOrder={selectedOrder}
                frontId={front.id}
              />
            </TabsContent>
          ))}
        </CardContent>
      </Tabs>
    </Card>
  );
}
