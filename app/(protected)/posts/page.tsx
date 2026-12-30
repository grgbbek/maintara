import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { PostsDataTable } from '@/components/posts/table'
import { Suspense } from 'react'

export default async function PostsPage() {
  return (
    <>
      <h1 className="font-bold text-2xl">Posts</h1>

      <Suspense fallback={<DataTableSkeleton />}>
        <PostsDataTable />
      </Suspense>
    </>
  )
}
