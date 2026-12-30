'use client'

import { PostWithAuthor } from '@/actions/post-actions'
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header'
import { DataTableFeatures } from '@/components/data-table/data-table-features'
import { PostRowActions } from '@/components/posts/row-actions'
import { createColumnHelper } from '@tanstack/react-table'

const columnHelper = createColumnHelper<DataTableFeatures, PostWithAuthor>()

// A fixed time zone gives the same text on the server and in the browser
const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export const POST_COLUMNS = columnHelper.columns([
  columnHelper.accessor('title', {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Title" />
    ),
  }),
  columnHelper.accessor('content', {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Content" />
    ),
    cell: ({ row }) => (
      <div className="max-w-xs truncate">{row.original.content}</div>
    ),
  }),
  columnHelper.accessor(post => post.author.name, {
    id: 'author',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Author" />
    ),
  }),
  columnHelper.accessor('published', {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => (row.original.published ? 'Published' : 'Draft'),
  }),
  columnHelper.accessor('createdAt', {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => dateFormat.format(new Date(row.original.createdAt)),
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => <PostRowActions post={row.original} />,
  }),
])
