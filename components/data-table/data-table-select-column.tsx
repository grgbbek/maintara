'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { createColumnHelper, type RowData } from '@tanstack/react-table'

import { type DataTableFeatures } from './data-table-features'

export function createSelectColumn<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>().display({
    id: 'select',
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => {
      const all = table.getIsAllPageRowsSelected()
      return (
        <Checkbox
          aria-label="Select all rows on this page"
          checked={all}
          indeterminate={!all && table.getIsSomePageRowsSelected()}
          onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
        />
      )
    },
    cell: ({ row }) => (
      <Checkbox
        aria-label="Select row"
        checked={row.getIsSelected()}
        onCheckedChange={value => row.toggleSelected(!!value)}
      />
    ),
  })
}
