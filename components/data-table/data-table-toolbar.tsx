'use client'

import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { type ReactTable, type RowData } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import Link from 'next/link'

import { DataTableBulkActions, type ExportRow } from './data-table-bulk-actions'
import { DataTableViewOptions } from './data-table-column-toggle'
import { type DataTableFeatures } from './data-table-features'
import {
  DataTableViewSwitcher,
  type DataView,
} from './data-table-view-switcher'

export function DataTableToolbar<TData extends RowData>({
  table,
  createLabel,
  pluralName,
  search,
  view,
  onViewChange,
  onCreate,
  createHref,
  onDeleteSelected,
  getExportRow,
}: {
  table: ReactTable<DataTableFeatures, TData>
  createLabel: string
  pluralName: string
  search: string
  view: DataView
  onViewChange: (view: DataView) => void
  onCreate?: () => void
  createHref?: string
  onDeleteSelected?: (rows: TData[]) => void
  getExportRow?: (row: TData) => ExportRow
}) {
  const selected = table
    .getFilteredSelectedRowModel()
    .rows.map(row => row.original)
  const createContent = (
    <>
      <Plus />
      {createLabel}
    </>
  )

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4">
      <Input
        aria-label="Search all columns"
        placeholder={`Search ${pluralName}...`}
        value={search}
        onChange={event => table.setGlobalFilter(event.target.value)}
        className="flex-1"
      />
      <div className="flex items-center gap-4">
        <DataTableViewOptions table={table} />
        <DataTableViewSwitcher view={view} onViewChange={onViewChange} />
        {(onDeleteSelected || getExportRow) && (
          <DataTableBulkActions
            rows={selected}
            onDelete={onDeleteSelected && (() => onDeleteSelected(selected))}
            getExportRow={getExportRow}
            exportFileName={pluralName}
          />
        )}
        {onCreate ? (
          <Button size="sm" onClick={onCreate}>
            {createContent}
          </Button>
        ) : (
          createHref && (
            <Link href={createHref} className={buttonVariants({ size: 'sm' })}>
              {createContent}
            </Link>
          )
        )}
      </div>
    </div>
  )
}
