'use client'

import { deletePost } from '@/actions/post-actions'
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

type DeletePostDialogProps = {
  postId: string
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}

export function DeletePostDialog({
  postId,
  title,
  open,
  onOpenChange,
  onDeleted,
}: DeletePostDialogProps) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    startTransition(async () => {
      try {
        const result = await deletePost(postId)
        if (!result.success) {
          toast.add({
            type: 'error',
            title: 'Failed to delete post',
            description: result.error,
          })
          return
        }
        toast.add({ type: 'success', title: 'Post deleted' })
        onOpenChange(false)
        onDeleted?.()
      } catch {
        toast.add({ type: 'error', title: 'Failed to delete post' })
      }
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this post?</AlertDialogTitle>
          <AlertDialogDescription>
            “{title}” will be permanently deleted. You can’t undo this.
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
