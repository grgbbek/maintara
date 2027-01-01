import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { UsersDataTableClient } from '@/components/users/table'
import { Suspense } from 'react'

export default function UsersPage() {
  return (
    <div>
      <h1 className="font-bold text-2xl">Users</h1>

      <Suspense fallback={<DataTableSkeleton />}>
        <UsersDataTableClient />
      </Suspense>
    </div>
  )
}
