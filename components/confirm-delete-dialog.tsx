'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from '@/components/ui/toast'
import { useTransition } from 'react'

export type DeleteResult = { deleted: number; error?: string }

type ConfirmDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Singular and plural nouns, such as "post" and "posts" */
  name: string
  pluralName?: string
  /** Shown when deleting a single item */
  label?: string
  count?: number
  onConfirm: () => Promise<DeleteResult>
  /** Runs only when everything was deleted */
  onDeleted?: () => void
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  name,
  pluralName = `${name}s`,
  label,
  count = 1,
  onConfirm,
  onDeleted,
}: ConfirmDeleteDialogProps) {
  const [isPending, startTransition] = useTransition()
  const noun = count === 1 ? name : pluralName
  const target = count === 1 && label ? `"${label}"` : `${count} ${noun}`

  function handleDelete() {
    startTransition(async () => {
      try {
        const { deleted, error } = await onConfirm()
        if (deleted < count) {
          toast.add({
            type: 'error',
            title: `Deleted ${deleted} of ${count} ${noun}`,
            description: error ?? 'You may not have permission',
          })
        } else {
          toast.add({ type: 'success', title: `Deleted ${target}` })
          onDeleted?.()
        }
        onOpenChange(false)
      } catch (error) {
        toast.add({
          type: 'error',
          title: `Failed to delete ${noun}`,
          description: error instanceof Error ? error.message : undefined,
        })
      }
    })
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={next => {
        if (!isPending) onOpenChange(next)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete {count === 1 ? `this ${name}` : `${count} ${noun}`}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {target} will be permanently deleted. You can’t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={handleDelete}
          >
            {isPending ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
