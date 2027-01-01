import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { PostsDataTableClient } from '@/components/posts/posts-data-table-client'
import { Suspense } from 'react'

export default async function PostsPage() {
  return (
    <>
      <h1 className="font-bold text-2xl">Posts</h1>

      <Suspense fallback={<DataTableSkeleton />}>
        <PostsDataTableClient />
      </Suspense>
    </>
  )
}
