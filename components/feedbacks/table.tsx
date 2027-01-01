'use client'

import { DataTable } from '@/components/data-table/data-table'
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { FEEDBACK_COLUMNS } from '@/components/feedbacks/columns'
import { FeedbackForm } from '@/components/feedbacks/form'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FEEDBACK_STATUS_LABELS,
  FEEDBACK_TYPE_LABELS,
} from '@/constants/feedback'
import { useZenstack } from '@/lib/use-zenstack'

const FEEDBACK_QUERY_ARGS = {
  orderBy: { createdAt: 'desc' as const },
  include: {
    poc: {
      select: { id: true, name: true, image: true },
    },
  },
}

export function FeedbacksDataTableClient() {
  const client = useZenstack()
  const { data, isPending, error, refetch } =
    client.feedback.useFindMany(FEEDBACK_QUERY_ARGS)
  const deleteMany = client.feedback.useDeleteMany()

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
      name="feedback"
      pluralName="feedback"
      createLabel="Add"
      columns={FEEDBACK_COLUMNS}
      data={data}
      getLabel={feedback => feedback.title}
      onDelete={async rows => {
        const { count } = await deleteMany.mutateAsync({
          where: { id: { in: rows.map(row => row.id) } },
        })
        return { deleted: count }
      }}
      getExportRow={feedback => ({
        Title: feedback.title,
        Description: feedback.description,
        Type: FEEDBACK_TYPE_LABELS[feedback.type],
        Status: FEEDBACK_STATUS_LABELS[feedback.status],
        POC: feedback.poc?.name ?? '',
        Created: new Date(feedback.createdAt).toISOString(),
      })}
      renderForm={({ row, close }) => (
        <FeedbackForm key={row?.id ?? 'new'} feedback={row} onDone={close} />
      )}
      renderCard={({ row, isSelected, select, actions }) => (
        <Card className={isSelected ? 'ring-2 ring-primary' : undefined}>
          <CardHeader className="flex items-start gap-3">
            {select}
            <CardTitle className="min-w-0 flex-1 wrap-break-word">
              {row.title}
            </CardTitle>
            {actions}
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-2">
            <Badge variant="secondary">
              {FEEDBACK_STATUS_LABELS[row.status]}
            </Badge>
            <p className="line-clamp-3 text-sm text-muted-foreground">
              {row.description}
            </p>
          </CardContent>
        </Card>
      )}
    />
  )
}
