'use client';
import { PlayerStats } from '@/lib/types';
import { Heart, Boxes, BrainCircuit, Bolt } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface StatsPanelProps {
  stats: PlayerStats;
}

const StatItem = ({ icon: Icon, label, value, max }: { icon: React.ElementType, label: string, value: number, max?: number }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-sm font-medium">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
      <span className="font-mono">{max ? `${value} / ${max}` : value}</span>
    </div>
    {max && <Progress value={(value / max) * 100} className="h-2" />}
  </div>
);

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <div className="space-y-4">
      <StatItem icon={Heart} label="Base HP" value={stats.hp} max={stats.maxHp} />
      <StatItem icon={Boxes} label="Supplies" value={stats.supplies} />
      <StatItem icon={BrainCircuit} label="Intel" value={stats.intel} />
      <StatItem icon={Bolt} label="Action Points" value={stats.actionPoints} max={stats.maxActionPoints} />
    </div>
  );
}
