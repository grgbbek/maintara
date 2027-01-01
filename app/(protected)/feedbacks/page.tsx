import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { FeedbacksDataTableClient } from '@/components/feedbacks/table'
import { Suspense } from 'react'

export default function FeedbacksPage() {
  return (
    <>
      <h1 className="font-bold text-2xl">Feedbacks</h1>

      <Suspense fallback={<DataTableSkeleton columnCount={6} />}>
        <FeedbacksDataTableClient />
      </Suspense>
    </>
  )
}
