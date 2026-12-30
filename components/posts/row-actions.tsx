'use client'

import { PostWithAuthor } from '@/actions/post-actions'
import { useDataTableEdit } from '@/components/data-table/data-table-edit-button'
import { DeletePostDialog } from '@/components/posts/delete-post-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export function PostRowActions({ post }: { post: PostWithAuthor }) {
  const { id, title } = post
  const openEdit = useDataTableEdit<PostWithAuthor>()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" className="size-8 p-0" />}
        >
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem render={<Link href={`/posts/${id}`} />}>
            <Eye />
            View post
          </DropdownMenuItem>
          {openEdit ? (
            <DropdownMenuItem onClick={() => openEdit(post)}>
              <Pencil />
              Edit post
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem render={<Link href={`/posts/${id}/edit`} />}>
              <Pencil />
              Edit post
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 />
            Delete post
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Outside the menu, so it stays open after the menu closes */}
      <DeletePostDialog
        postId={id}
        title={title}
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
      />
    </>
  )
}
