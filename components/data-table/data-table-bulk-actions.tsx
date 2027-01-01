'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronDown, Download, Trash2 } from 'lucide-react'

export type ExportRow = Record<string, string | number | boolean>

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
}: {
  rows: TData[]
  onDelete?: () => void
  getExportRow?: (row: TData) => ExportRow
  exportFileName: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={rows.length === 0}
        render={<Button variant="outline" size="sm" />}
      >
        Actions{rows.length > 0 && ` (${rows.length})`}
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {getExportRow && (
          <DropdownMenuItem
            onClick={() => downloadCsv(rows.map(getExportRow), exportFileName)}
          >
            <Download />
            Export selected
          </DropdownMenuItem>
        )}
        {onDelete && (
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2 />
            Delete selected
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
