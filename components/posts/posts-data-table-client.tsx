'use client'

import { DataTable } from '@/components/data-table/data-table'
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { POST_COLUMNS } from '@/components/posts/columns'
import { useZenstack } from '@/lib/use-zenstack'

const POST_QUERY_ARGS = {
  orderBy: { createdAt: 'desc' as const },
  include: { author: true },
}

export function PostsDataTableClient() {
  const client = useZenstack()
  const { data, isPending, error, refetch } =
    client.post.useFindMany(POST_QUERY_ARGS)
  const deleteMany = client.post.useDeleteMany()

  if (isPending) return <DataTableSkeleton />
  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-destructive">
          Could not load posts: {error.message}
        </p>
        <button type="button" onClick={() => refetch()} className="underline">
          Retry
        </button>
      </div>
    )
  }

  return (
    <DataTable
      name="post"
      columns={POST_COLUMNS}
      data={data}
      getLabel={post => post.title}
      getViewHref={post => `/posts/${post.id}`}
      createHref="/posts/new"
      getEditHref={post => `/posts/${post.id}/edit`}
      onDelete={async posts => {
        // Your access policies skip posts the user doesn't own
        const { count } = await deleteMany.mutateAsync({
          where: { id: { in: posts.map(post => post.id) } },
        })
        return { deleted: count }
      }}
      getExportRow={post => ({
        Title: post.title,
        Content: post.content ?? '',
        Author: post.author.name ?? 'Unknown',
        Status: post.published ? 'Published' : 'Draft',
        Created: new Date(post.createdAt).toISOString(),
      })}
      // renderForm={({ row, close }) => (
      //   <PostForm
      //     key={row?.id ?? 'new'}
      //     post={
      //       row && {
      //         id: row.id,
      //         title: row.title,
      //         content: row.content ?? '',
      //         published: row.published,
      //       }
      //     }
      //     onDone={() => {
      //       close()
      //       // PostForm saves with server actions, so reload the list here
      //       refetch()
      //     }}
      //   />
      // )}
    />
  )
}
