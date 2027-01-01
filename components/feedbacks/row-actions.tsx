'use client'

import { useDataTableEdit } from '@/components/data-table/data-table-edit-button'
import { DeleteFeedbackDialog } from '@/components/feedbacks/delete-feedback-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { FeedbackWithPocSummary } from '@/types/feedback'
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export function FeedbackRowActions({
  feedback,
}: {
  feedback: FeedbackWithPocSummary
}) {
  const { id, title } = feedback
  const openEdit = useDataTableEdit<FeedbackWithPocSummary>()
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
          <DropdownMenuItem render={<Link href={`/feedbacks/${id}`} />}>
            <Eye />
            View feedback
          </DropdownMenuItem>
          {openEdit ? (
            <DropdownMenuItem onClick={() => openEdit(feedback)}>
              <Pencil />
              Edit feedback
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem render={<Link href={`/feedbacks/${id}/edit`} />}>
              <Pencil />
              Edit feedback
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 />
            Delete feedback
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Outside the menu, so it stays open after the menu closes */}
      <DeleteFeedbackDialog
        id={id}
        title={title}
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
      />
    </>
  )
}
