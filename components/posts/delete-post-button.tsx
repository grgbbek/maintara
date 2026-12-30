'use client'

import { DeletePostDialog } from '@/components/posts/delete-post-dialog'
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
      <DeletePostDialog
        postId={id}
        title={title}
        open={open}
        onOpenChange={setOpen}
        onDeleted={() => router.replace('/posts')}
      />
    </>
  )
}
