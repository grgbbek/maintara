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
import { useZenstack } from '@/lib/use-zenstack'

export function DeleteFeedbackDialog({
  id,
  title,
  open,
  onOpenChange,
}: {
  id: string
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const client = useZenstack()
  const remove = client.feedback.useDelete()

  async function handleDelete() {
    try {
      await remove.mutateAsync({ where: { id } })
      toast.add({ type: 'success', title: 'Feedback deleted' })
      onOpenChange(false)
    } catch (error) {
      toast.add({
        type: 'error',
        title: 'Failed to delete feedback',
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this feedback?</AlertDialogTitle>
          <AlertDialogDescription>
            “{title}” will be permanently deleted. You can’t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={remove.isPending}
            onClick={handleDelete}
          >
            {remove.isPending ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
