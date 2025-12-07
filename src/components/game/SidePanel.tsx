'use client';

import { OrderPalette } from './OrderPalette';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '../ui/separator';

export function SidePanel() {
  return (
    <div className="flex flex-col gap-4 h-full">
      <Card className="flex-shrink-0">
        <CardHeader className="p-4">
          <CardTitle className="text-lg">Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <OrderPalette />
        </CardContent>
      </Card>
      
      <Card className="flex-shrink-0">
        <CardHeader className="p-4">
          <CardTitle className="text-lg">Structures</CardTitle>
          <CardDescription className="text-xs">Passive bonuses per wave.</CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
          <p>No structures built.</p>
        </CardContent>
      </Card>

      <Card className="flex-1 flex flex-col min-h-0">
        <CardHeader className="p-4">
          <CardTitle className="text-lg">Log</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 overflow-auto flex-1">
          <div className="text-sm text-muted-foreground space-y-2">
            <div>Turn 1: Initializing... The timeline is stable.</div>
            {/* Log messages will be populated here */}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
