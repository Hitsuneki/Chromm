'use client';

import { OrderType } from '@/lib/types';
import { ORDERS } from '@/lib/game-data';
import { OrderCard } from './OrderCard';

interface OrderPaletteProps {
  selectedOrder: OrderType | null;
  onSelectOrder: (orderId: OrderType | null) => void;
}

export function OrderPalette({ selectedOrder, onSelectOrder }: OrderPaletteProps) {
  const handleSelect = (orderId: OrderType) => {
    onSelectOrder(selectedOrder === orderId ? null : orderId);
  };

  return (
    <div className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Available Orders</h3>
      <div className="grid grid-cols-2 gap-2">
        {ORDERS.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            isSelected={selectedOrder === order.id}
            onClick={() => handleSelect(order.id)}
          />
        ))}
      </div>
    </div>
  );
}
