'use client'

import { sortableHeader } from '@/components/data-table/data-table-column-header'
import { DataTableFeatures } from '@/components/data-table/data-table-features'
import { User } from '@/types/auth'
import { createColumnHelper } from '@tanstack/react-table'

const columnHelper = createColumnHelper<DataTableFeatures, User>()

// A fixed time zone gives the same text on the server and in the browser
const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export const USER_COLUMNS = columnHelper.columns([
  columnHelper.accessor('name', { header: sortableHeader('Name') }),
  columnHelper.accessor('email', { header: sortableHeader('Email') }),
  columnHelper.accessor('createdAt', {
    header: sortableHeader('Created'),
    cell: ({ row }) => dateFormat.format(new Date(row.original.createdAt)),
  }),
])
