'use client'

import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header'
import { DataTableFeatures } from '@/components/data-table/data-table-features'
import { FeedbackRowActions } from '@/components/feedbacks/row-actions'
import {
  FEEDBACK_STATUS_LABELS,
  FEEDBACK_TYPE_LABELS,
} from '@/constants/feedback'
import { FeedbackWithPocSummary } from '@/types/feedback'
import { createColumnHelper } from '@tanstack/react-table'

const columnHelper = createColumnHelper<
  DataTableFeatures,
  FeedbackWithPocSummary
>()

// A fixed time zone gives the same text on the server and in the browser
const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export const FEEDBACK_COLUMNS = columnHelper.columns([
  columnHelper.accessor('title', {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Title" />
    ),
  }),
  columnHelper.accessor('description', {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Description" />
    ),
    cell: ({ row }) => (
      <div className="max-w-xs truncate">{row.original.description}</div>
    ),
  }),
  columnHelper.accessor(feedback => feedback.poc?.name, {
    id: 'poc',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="POC" />
    ),
  }),
  columnHelper.accessor(feedback => FEEDBACK_TYPE_LABELS[feedback.type], {
    id: 'type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Type" />
    ),
  }),
  columnHelper.accessor(feedback => FEEDBACK_STATUS_LABELS[feedback.status], {
    id: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
  }),
  columnHelper.accessor('createdAt', {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => dateFormat.format(new Date(row.original.createdAt)),
  }),
  columnHelper.display({
    id: 'actions',
    cell: ({ row }) => <FeedbackRowActions feedback={row.original} />,
  }),
])
