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
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/toast'
import { ChevronDown, Download, Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'

export type ExportRow = Record<string, string | number | boolean>

export type BulkDeleteResult = {
  deleted: number
  failed: number
  error?: string
}

function toCsvCell(value: string | number | boolean) {
  let text = String(value)
  // Stops spreadsheet apps from running user text as a formula
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

function downloadCsv(rows: ExportRow[], fileName: string) {
  const headers = Object.keys(rows[0])
  const lines = [
    headers.map(toCsvCell).join(','),
    ...rows.map(row => headers.map(key => toCsvCell(row[key])).join(',')),
  ]
  // The BOM makes Excel read the file as UTF-8
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export function DataTableBulkActions<TData>({
  rows,
  onDelete,
  getExportRow,
  exportFileName,
  onDone,
}: {
  rows: TData[]
  onDelete?: (rows: TData[]) => Promise<BulkDeleteResult>
  getExportRow?: (row: TData) => ExportRow
  exportFileName: string
  onDone: () => void
}) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!onDelete) return
    startTransition(async () => {
      try {
        const { deleted, failed, error } = await onDelete(rows)
        if (failed > 0) {
          toast.add({
            type: 'error',
            title: `Deleted ${deleted}, failed to delete ${failed}`,
            description: error,
          })
        } else {
          toast.add({ type: 'success', title: `Deleted ${deleted} item(s)` })
          onDone()
        }
        setConfirmOpen(false)
      } catch {
        toast.add({ type: 'error', title: 'Failed to delete items' })
      }
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={rows.length === 0 || isPending}
          render={<Button variant="outline" size="sm" />}
        >
          Actions{rows.length > 0 && ` (${rows.length})`}
          <ChevronDown />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {getExportRow && (
            <DropdownMenuItem
              onClick={() =>
                downloadCsv(rows.map(getExportRow), exportFileName)
              }
            >
              <Download />
              Export selected
            </DropdownMenuItem>
          )}
          {onDelete && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 />
              Delete selected
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={confirmOpen}
        onOpenChange={open => {
          if (!isPending) setConfirmOpen(open)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {rows.length} item(s)?</AlertDialogTitle>
            <AlertDialogDescription>
              The selected items will be permanently deleted. You can’t undo
              this.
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
    </>
  )
}
