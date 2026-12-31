'use client'

import { useZenstack } from '@/lib/use-zenstack'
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
  const client = useZenstack()
  const deletePost = client.post.useDelete()

  async function handleDelete() {
    try {
      await deletePost.mutateAsync({ where: { id: postId } })
      toast.add({ type: 'success', title: 'Post deleted' })
      onOpenChange(false)
      onDeleted?.()
    } catch (error) {
      toast.add({
        type: 'error',
        title: 'Failed to delete post',
        description:
          error instanceof Error ? error.message : 'Check your connection',
      })
    }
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
          <AlertDialogCancel disabled={deletePost.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deletePost.isPending}
            onClick={handleDelete}
          >
            {deletePost.isPending ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
