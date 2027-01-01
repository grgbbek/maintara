'use client'

import {
  ConfirmDeleteDialog,
  type DeleteResult,
} from '@/components/confirm-delete-dialog'
import {
  DataTableBulkActions,
  type ExportRow,
} from '@/components/data-table/data-table-bulk-actions'
import { DataTableViewOptions } from '@/components/data-table/data-table-column-toggle'
import {
  DATA_TABLE_FEATURE,
  DataTableFeatures,
} from '@/components/data-table/data-table-features'
import { DataTablePagination } from '@/components/data-table/data-table-pagination'
import {
  createActionsColumn,
  RowActionsContext,
} from '@/components/data-table/data-table-row-actions'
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
  RowSelectionState,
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

type DataTableProps<TData extends RowData & { id: string }> = {
  /** Singular noun, used in buttons, dialogs and messages */
  name: string
  pluralName?: string
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
  getLabel: (row: TData) => string

  /** Dialog forms. row is undefined when creating */
  renderForm?: (props: { row?: TData; close: () => void }) => ReactNode
  /** Page forms. Ignored for create and edit when renderForm is set */
  createHref?: string
  getEditHref?: (row: TData) => string
  getViewHref?: (row: TData) => string

  onDelete?: (rows: TData[]) => Promise<DeleteResult>
  getExportRow?: (row: TData) => ExportRow
}

export function DataTable<TData extends RowData & { id: string }>({
  name,
  pluralName = `${name}s`,
  columns,
  data,
  getLabel,
  renderForm,
  createHref,
  getEditHref,
  getViewHref,
  onDelete,
  getExportRow,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  // Rows stay set while the dialogs animate closed
  const [form, setForm] = useState<{ open: boolean; row?: TData }>({
    open: false,
  })
  const [removal, setRemoval] = useState<{ open: boolean; rows: TData[] }>({
    open: false,
    rows: [],
  })
  const closeForm = () => setForm(current => ({ ...current, open: false }))

  const hasBulkActions = Boolean(onDelete || getExportRow)
  const hasRowActions = Boolean(
    renderForm || getEditHref || getViewHref || onDelete,
  )
  const tableColumns = useMemo(
    () => [
      ...(hasBulkActions ? [createSelectColumn<TData>()] : []),
      ...columns,
      ...(hasRowActions ? [createActionsColumn<TData>()] : []),
    ],
    [columns, hasBulkActions, hasRowActions],
  )

  const rowActions = {
    getViewHref: getViewHref && ((row: unknown) => getViewHref(row as TData)),
    getEditHref: getEditHref && ((row: unknown) => getEditHref(row as TData)),
    onEdit: renderForm
      ? (row: unknown) => setForm({ open: true, row: row as TData })
      : undefined,
    onDelete: onDelete
      ? (row: unknown) => setRemoval({ open: true, rows: [row as TData] })
      : undefined,
  }

  const table = useTable({
    features: DATA_TABLE_FEATURE,
    data,
    columns: tableColumns,
    getRowId: row => row.id,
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

  const selected = table
    .getFilteredSelectedRowModel()
    .rows.map(row => row.original)
  const createLabel = `New ${name}`

  return (
    <RowActionsContext.Provider value={rowActions}>
      <div className="flex items-center justify-between py-4 gap-4">
        <Input
          aria-label="Search all columns"
          placeholder={`Search ${pluralName}...`}
          value={globalFilter}
          onChange={event => table.setGlobalFilter(event.target.value)}
          className="max-w-sm"
        />
        <div className="flex items-center gap-4">
          <DataTableViewOptions table={table} />
          {hasBulkActions && (
            <DataTableBulkActions
              rows={selected}
              onDelete={
                onDelete && (() => setRemoval({ open: true, rows: selected }))
              }
              getExportRow={getExportRow}
              exportFileName={pluralName}
            />
          )}
          {renderForm ? (
            <Button size="sm" onClick={() => setForm({ open: true })}>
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
                  No {pluralName} found.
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
          open={form.open}
          onOpenChange={open => {
            if (!open) closeForm()
          }}
        >
          <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {form.row ? `Edit ${name}` : createLabel}
              </DialogTitle>
            </DialogHeader>
            {renderForm({ row: form.row, close: closeForm })}
          </DialogContent>
        </Dialog>
      )}
      {onDelete && (
        <ConfirmDeleteDialog
          open={removal.open}
          onOpenChange={open => setRemoval(current => ({ ...current, open }))}
          name={name}
          pluralName={pluralName}
          label={removal.rows[0] && getLabel(removal.rows[0])}
          count={removal.rows.length}
          onConfirm={() => onDelete(removal.rows)}
          onDeleted={() =>
            setRowSelection(current => {
              const next = { ...current }
              for (const row of removal.rows) delete next[row.id]
              return next
            })
          }
        />
      )}
    </RowActionsContext.Provider>
  )
}
