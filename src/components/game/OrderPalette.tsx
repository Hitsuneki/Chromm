'use client';

import { OrderType } from '@/lib/types';
import { ORDERS } from '@/lib/game-data';
import { OrderCard } from './OrderCard';
import { useGame } from '@/contexts/GameContext';

export function OrderPalette() {
  const { selectedOrder, setSelectedOrder } = useGame();
  
  const handleSelect = (orderId: OrderType) => {
    setSelectedOrder(selectedOrder === orderId ? null : orderId);
  };

  return (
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
  );
}
