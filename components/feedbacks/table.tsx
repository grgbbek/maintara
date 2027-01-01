'use client'

import { DataTable } from '@/components/data-table/data-table'
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { FEEDBACK_COLUMNS } from '@/components/feedbacks/columns'
import { FeedbackForm } from '@/components/feedbacks/form'
import {
  FEEDBACK_STATUS_LABELS,
  FEEDBACK_TYPE_LABELS,
} from '@/constants/feedback'
import { useZenstack } from '@/lib/use-zenstack'
import { FeedbackWithPocSummary } from '@/types/feedback'

const FEEDBACK_QUERY_ARGS = {
  orderBy: { createdAt: 'desc' as const },
  include: {
    poc: {
      select: { id: true, name: true, email: true, image: true },
    },
  },
}

export function FeedbacksDataTableClient() {
  const client = useZenstack()
  const { data, isPending, error, refetch } =
    client.feedback.useFindMany(FEEDBACK_QUERY_ARGS)
  const deleteMany = client.feedback.useDeleteMany()

  async function deleteSelected(rows: FeedbackWithPocSummary[]) {
    const { count } = await deleteMany.mutateAsync({
      where: { id: { in: rows.map(row => row.id) } },
    })
    const failed = rows.length - count
    return {
      deleted: count,
      failed,
      error:
        failed > 0
          ? 'You can only delete feedback where you are the POC'
          : undefined,
    }
  }

  if (isPending) return <DataTableSkeleton columnCount={6} />
  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-destructive">
          Could not load feedback: {error.message}
        </p>
        <button type="button" onClick={() => refetch()} className="underline">
          Retry
        </button>
      </div>
    )
  }

  return (
    <DataTable
      columns={FEEDBACK_COLUMNS}
      data={data}
      getRowId={feedback => feedback.id}
      searchPlaceholder="Search feedback..."
      createLabel="New feedback"
      editLabel="Edit feedback"
      onBulkDelete={deleteSelected}
      exportFileName="feedback"
      getExportRow={feedback => ({
        Title: feedback.title,
        Description: feedback.description,
        Type: FEEDBACK_TYPE_LABELS[feedback.type],
        Status: FEEDBACK_STATUS_LABELS[feedback.status],
        POC: feedback.poc?.name ?? '',
        Created: new Date(feedback.createdAt).toISOString(),
      })}
      formMode="dialog"
      renderForm={({ row, close }) => (
        <FeedbackForm key={row?.id ?? 'new'} feedback={row} onDone={close} />
      )}
    />
  )
}
