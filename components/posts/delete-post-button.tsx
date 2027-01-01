'use client'

import { deletePost } from '@/actions/post-actions'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function DeletePostButton({ id, title }: { id: string; title: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
        <Trash2 />
        Delete
      </Button>
      <ConfirmDeleteDialog
        open={open}
        onOpenChange={setOpen}
        name="post"
        label={title}
        onConfirm={async () => {
          const result = await deletePost(id)
          return result.success
            ? { deleted: 1 }
            : { deleted: 0, error: result.error }
        }}
        onDeleted={() => router.replace('/posts')}
      />
    </>
  )
}
