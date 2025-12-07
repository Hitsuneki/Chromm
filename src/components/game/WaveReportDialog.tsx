'use client';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { WaveReport } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';

interface WaveReportDialogProps {
  report: WaveReport;
  onClose: () => void;
}

export function WaveReportDialog({ report, onClose }: WaveReportDialogProps) {
  const isOpen = !!report;

  if (!report) return null;

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Wave {report.wave} Report</AlertDialogTitle>
          <AlertDialogDescription>
            Summary of events from the resolved wave.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ScrollArea className="max-h-60 w-full rounded-md border p-4">
            <div className="space-y-2">
                {report.messages.map((message, index) => (
                    <p key={index} className="text-sm text-muted-foreground">{message}</p>
                ))}
            </div>
        </ScrollArea>
        <AlertDialogFooter>
          <AlertDialogAction onClick={onClose}>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
