'use client';

import { Button } from "../ui/button";
import { useGame } from "@/contexts/GameContext";
import { FastForward, Pause, Play } from "lucide-react";

export function BottomBar() {
  const { handleResolveTimeline, isResolving } = useGame();

  return (
    <footer className="flex items-center justify-center p-2 border-t bg-background/95">
       <div className="flex items-center gap-2">
         <Button variant="outline" size="sm">Speed x1</Button>
         <Button 
            className="w-48"
            onClick={handleResolveTimeline}
            disabled={isResolving}
            size="lg"
            >
            {isResolving ? (
                <><Pause className="mr-2 h-4 w-4 animate-pulse"/> Resolving...</>
            ) : (
                <><Play className="mr-2 h-4 w-4"/> Resolve Wave</>
            )}
        </Button>
         <Button variant="outline" size="sm">Show Both Fronts</Button>
       </div>
    </footer>
  );
}
