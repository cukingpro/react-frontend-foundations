'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Ban, CheckCircle2, Loader2, RotateCcw, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { updateFlightStatusAction } from '@/lib/actions/flights';
import {
  getStatusTransitions,
  type FlightStatus,
} from '@/lib/flights/constants';

export function StatusWorkflow({
  flightId,
  flightNumber,
  status,
  delayMinutes,
}: {
  flightId: string;
  flightNumber: string;
  status: FlightStatus;
  delayMinutes: number;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const transitions = getStatusTransitions(status);
  const directTransitions = transitions.filter((item) => !item.destructive);
  const destructiveTransition = transitions.find((item) => item.destructive);

  function runStatus(nextStatus: FlightStatus, onSuccess?: () => void) {
    startTransition(async () => {
      const result = await updateFlightStatusAction(flightId, nextStatus);
      if (result.ok) {
        toast.success(result.message);
        onSuccess?.();
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {directTransitions.map((transition) => (
        <Button
          key={transition.status}
          type="button"
          variant={status === 'cancelled' ? 'outline' : 'blue'}
          onClick={() => runStatus(transition.status)}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : status === 'cancelled' ? (
            <RotateCcw aria-hidden="true" />
          ) : (
            <CheckCircle2 aria-hidden="true" />
          )}
          {transition.label}
        </Button>
      ))}

      {destructiveTransition && (
        <>
          <Button
            type="button"
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
            disabled={isPending}
          >
            <Ban aria-hidden="true" />
            {destructiveTransition.label}
          </Button>
          <AlertDialog
            open={confirmOpen}
            onOpenChange={(nextOpen) => {
              if (!isPending) setConfirmOpen(nextOpen);
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-destructive">
                  <TriangleAlert aria-hidden="true" className="size-5" />
                </div>
                <AlertDialogTitle>Cancel flight {flightNumber}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This marks flight {flightNumber} as cancelled on the public status board and
                  clears the {delayMinutes} minute delay. Passengers will see the cancelled
                  status immediately.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isPending}>Keep flight</AlertDialogCancel>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isPending}
                  onClick={() =>
                    runStatus('cancelled', () => {
                      setConfirmOpen(false);
                    })
                  }
                >
                  {isPending ? (
                    <Loader2 aria-hidden="true" className="animate-spin" />
                  ) : (
                    <Ban aria-hidden="true" />
                  )}
                  {isPending ? 'Cancelling…' : 'Cancel flight'}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}

      {transitions.length === 0 && (
        <p className="text-sm text-muted-foreground">
          This flight has landed. No further status actions are available.
        </p>
      )}
    </div>
  );
}
