'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2, TriangleAlert } from 'lucide-react';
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
import { deleteFlightAction } from '@/lib/actions/flights';

export function DeleteFlightDialog({
  flightId,
  flightNumber,
  flightContext,
  redirectTo,
  size = 'sm',
}: {
  flightId: string;
  flightNumber: string;
  flightContext: string;
  redirectTo?: string;
  size?: 'sm' | 'default' | 'lg';
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteFlightAction(flightId);
      if (result.ok) {
        toast.success(result.message);
        setOpen(false);
        if (redirectTo) {
          router.push(redirectTo);
        }
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        size={size}
        onClick={() => setOpen(true)}
        aria-label={`Delete flight ${flightNumber}`}
      >
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!isPending) setOpen(nextOpen);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-destructive">
              <TriangleAlert aria-hidden="true" className="size-5" />
            </div>
            <AlertDialogTitle>Delete flight {flightNumber}?</AlertDialogTitle>
            <AlertDialogDescription>
              {flightContext}. This permanently removes the flight from the flight status board
              and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Keep flight</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirm}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              {isPending ? 'Deleting…' : 'Delete flight'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
