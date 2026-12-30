'use client'

import {
  type BulkDeleteResult,
  DataTableBulkActions,
  type ExportRow,
} from '@/components/data-table/data-table-bulk-actions'
import { DataTableViewOptions } from '@/components/data-table/data-table-column-toggle'
import { DataTableEditContext } from '@/components/data-table/data-table-edit-button'
import {
  DATA_TABLE_FEATURE,
  DataTableFeatures,
} from '@/components/data-table/data-table-features'
import { DataTablePagination } from '@/components/data-table/data-table-pagination'
import { createSelectColumn } from '@/components/data-table/data-table-select-column'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ColumnDef,
  ColumnFiltersState,
  ColumnVisibilityState,
  RowData,
  SortingState,
  useTable,
} from '@tanstack/react-table'
import { cn } from 'cn'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { ReactNode, useMemo, useState } from 'react'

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

type FormModeProps<TData> =
  | {
      formMode?: 'page'
      createHref?: string
      renderForm?: never
    }
  | {
      formMode: 'dialog'
      createHref?: never
      renderForm: (props: { row?: TData; close: () => void }) => ReactNode
    }

type DataTableProps<TData extends RowData> = FormModeProps<TData> & {
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
  searchPlaceholder?: string
  emptyMessage?: string
  createLabel?: string
  editLabel?: string
  // Keeps the selection on the right rows when data changes
  getRowId?: (row: TData) => string
  // Passing either of these adds the checkbox column and the Actions menu
  onBulkDelete?: (rows: TData[]) => Promise<BulkDeleteResult>
  getExportRow?: (row: TData) => ExportRow
  exportFileName?: string
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  searchPlaceholder = 'Search...',
  emptyMessage = 'No results.',
  createHref,
  createLabel = 'New',
  editLabel = 'Edit',
  formMode = 'page',
  renderForm,
  getRowId,
  onBulkDelete,
  getExportRow,
  exportFileName = 'export',
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  // row stays set while the dialog animates closed
  const [dialog, setDialog] = useState<{ open: boolean; row?: TData }>({
    open: false,
  })
  const closeDialog = () => setDialog(current => ({ ...current, open: false }))
  const openEdit = (row: unknown) =>
    setDialog({ open: true, row: row as TData })

  const hasBulkActions = Boolean(onBulkDelete || getExportRow)
  const tableColumns = useMemo(
    () =>
      hasBulkActions ? [createSelectColumn<TData>(), ...columns] : columns,
    [columns, hasBulkActions],
  )

  const table = useTable({
    features: DATA_TABLE_FEATURE,
    data,
    columns: tableColumns,
    getRowId,
    // Text matching for every data column, including numbers
    defaultColumn: { filterFn: 'includesString' },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <DataTableEditContext.Provider
      value={formMode === 'dialog' ? openEdit : null}
    >
      <div className="flex items-center justify-between py-4 gap-4">
        <Input
          aria-label="Search all columns"
          placeholder={searchPlaceholder}
          value={globalFilter}
          onChange={event => table.setGlobalFilter(event.target.value)}
          className="max-w-sm"
        />
        <div className="flex items-center gap-4">
          <DataTableViewOptions table={table} />
          {hasBulkActions && (
            <DataTableBulkActions
              rows={table
                .getFilteredSelectedRowModel()
                .rows.map(row => row.original)}
              onDelete={onBulkDelete}
              getExportRow={getExportRow}
              exportFileName={exportFileName}
              onDone={() => setRowSelection({})}
            />
          )}
          {formMode === 'dialog' ? (
            <Button size="sm" onClick={() => setDialog({ open: true })}>
              <Plus />
              {createLabel}
            </Button>
          ) : (
            createHref && (
              <Link
                href={createHref}
                className={buttonVariants({ size: 'sm' })}
              >
                <Plus />
                {createLabel}
              </Link>
            )
          )}
        </div>
      </div>
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className="group">
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead
                      key={header.id}
                      className={stickyClass(header.column.id)}
                    >
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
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
      {renderForm && (
        <Dialog
          open={dialog.open}
          onOpenChange={open => {
            if (!open) closeDialog()
          }}
        >
          <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{dialog.row ? editLabel : createLabel}</DialogTitle>
            </DialogHeader>
            {renderForm({ row: dialog.row, close: closeDialog })}
          </DialogContent>
        </Dialog>
      )}
    </DataTableEditContext.Provider>
  )
}
