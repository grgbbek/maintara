'use client'

import { useDataTableEdit } from '@/components/data-table/data-table-edit-button'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DeleteUserDialog } from '@/components/users/delete-dialog'
import { User } from '@/types/auth'
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export function UserRowActions({ user }: { user: User }) {
  const { id, name } = user
  const openEdit = useDataTableEdit<User>()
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
          <DropdownMenuItem render={<Link href={`/users/${id}`} />}>
            <Eye />
            View user
          </DropdownMenuItem>
          {openEdit ? (
            <DropdownMenuItem onClick={() => openEdit(user)}>
              <Pencil />
              Edit user
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem render={<Link href={`/users/${id}/edit`} />}>
              <Pencil />
              Edit user
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 />
            Delete user
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Outside the menu, so it stays open after the menu closes */}
      <DeleteUserDialog
        id={id}
        title={name}
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
      />
    </>
  )
}
