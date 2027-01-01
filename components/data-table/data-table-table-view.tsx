'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { type ReactTable, type RowData } from '@tanstack/react-table'
import { cn } from 'cn'

import { type DataTableFeatures } from './data-table-features'
import { DataTablePagination } from './data-table-pagination'

// Pinned cells need solid backgrounds, or scrolled text shows through them
function stickyClass(columnId: string) {
  if (columnId !== 'select' && columnId !== 'actions') return undefined

  return cn(
    'sticky z-10 w-px bg-background',
    'group-hover:bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))]',
    'group-has-aria-expanded:bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))]',
    'group-data-[state=selected]:bg-muted',
    columnId === 'select' ? 'left-0' : 'right-0',
  )
}

export function DataTableTableView<TData extends RowData>({
  table,
  emptyMessage,
}: {
  table: ReactTable<DataTableFeatures, TData>
  emptyMessage: string
}) {
  const { rows } = table.getRowModel()

  return (
    <>
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className="group">
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    className={stickyClass(header.column.id)}
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map(row => (
                <TableRow
                  key={row.id}
                  className="group"
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      className={stickyClass(cell.column.id)}
                    >
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={table.getVisibleLeafColumns().length}
                  className="h-24 text-center"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="py-4">
        <DataTablePagination table={table} />
      </div>
    </>
  )
}
