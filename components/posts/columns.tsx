'use client'

import { PostWithAuthor } from '@/actions/post-actions'
import { sortableHeader } from '@/components/data-table/data-table-column-header'
import { DataTableFeatures } from '@/components/data-table/data-table-features'
import { createColumnHelper } from '@tanstack/react-table'

const columnHelper = createColumnHelper<DataTableFeatures, PostWithAuthor>()

// A fixed time zone gives the same text on the server and in the browser
const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export const POST_COLUMNS = columnHelper.columns([
  columnHelper.accessor('title', { header: sortableHeader('Title') }),
  columnHelper.accessor('content', {
    header: sortableHeader('Content'),
    cell: ({ row }) => (
      <div className="max-w-xs truncate">{row.original.content}</div>
    ),
  }),
  columnHelper.accessor(post => post.author.name, {
    id: 'author',
    header: sortableHeader('Author'),
  }),
  columnHelper.accessor(post => (post.published ? 'Published' : 'Draft'), {
    id: 'status',
    header: sortableHeader('Status'),
  }),
  columnHelper.accessor('createdAt', {
    header: sortableHeader('Created'),
    cell: ({ row }) => dateFormat.format(new Date(row.original.createdAt)),
  }),
])
