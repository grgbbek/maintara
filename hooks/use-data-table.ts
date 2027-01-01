'use client'

import {
  ColumnDef,
  ColumnFiltersState,
  ColumnVisibilityState,
  RowData,
  RowSelectionState,
  SortingState,
  useTable,
} from '@tanstack/react-table'
import { useMemo, useState } from 'react'

import {
  DATA_TABLE_FEATURE,
  DataTableFeatures,
} from '@/components/data-table/data-table-features'
import { createActionsColumn } from '@/components/data-table/data-table-row-actions'
import { createSelectColumn } from '@/components/data-table/data-table-select-column'

export function useDataTable<TData extends RowData & { id: string }>({
  columns,
  data,
  selectable,
  rowActions,
}: {
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
  selectable: boolean
  rowActions: boolean
}) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const tableColumns = useMemo(
    () => [
      ...(selectable ? [createSelectColumn<TData>()] : []),
      ...columns,
      ...(rowActions ? [createActionsColumn<TData>()] : []),
    ],
    [columns, selectable, rowActions],
  )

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

  function deselect(ids: string[]) {
    setRowSelection(current => {
      const next = { ...current }
      for (const id of ids) delete next[id]
      return next
    })
  }

  return { table, sorting, globalFilter, deselect }
}
