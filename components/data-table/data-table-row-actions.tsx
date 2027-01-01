'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { createColumnHelper, type RowData } from '@tanstack/react-table'
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { createContext, useContext } from 'react'

import { type DataTableFeatures } from './data-table-features'

type RowActions = {
  getViewHref?: (row: unknown) => string
  getEditHref?: (row: unknown) => string
  onEdit?: (row: unknown) => void
  onDelete?: (row: unknown) => void
}

export const RowActionsContext = createContext<RowActions>({})

function RowActionsMenu({ row }: { row: unknown }) {
  const { getViewHref, getEditHref, onEdit, onDelete } =
    useContext(RowActionsContext)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="size-8 p-0" />}
      >
        <span className="sr-only">Open menu</span>
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {getViewHref && (
          <DropdownMenuItem render={<Link href={getViewHref(row)} />}>
            <Eye />
            View
          </DropdownMenuItem>
        )}
        {onEdit ? (
          <DropdownMenuItem onClick={() => onEdit(row)}>
            <Pencil />
            Edit
          </DropdownMenuItem>
        ) : (
          getEditHref && (
            <DropdownMenuItem render={<Link href={getEditHref(row)} />}>
              <Pencil />
              Edit
            </DropdownMenuItem>
          )
        )}
        {onDelete && (
          <DropdownMenuItem variant="destructive" onClick={() => onDelete(row)}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function createActionsColumn<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>().display({
    id: 'actions',
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) => <RowActionsMenu row={row.original} />,
  })
}
