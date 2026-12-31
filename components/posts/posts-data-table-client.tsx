'use client'

import { DataTable } from '@/components/data-table/data-table'
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton'
import { POST_COLUMNS } from '@/components/posts/columns'
import { PostForm } from '@/components/posts/form'
import { useZenstack } from '@/lib/use-zenstack'
import { PostWithAuthor } from '@/types/post'

const POST_QUERY_ARGS = {
  orderBy: { createdAt: 'desc' as const },
  include: {
    author: {
      select: { id: true, name: true, image: true },
    },
  },
}

export function PostsDataTableClient() {
  const client = useZenstack()
  const { data, isPending, error, refetch } = client.post.useFindMany(
    POST_QUERY_ARGS,
  )
  const deleteMany = client.post.useDeleteMany()

  if (isPending) return <DataTableSkeleton />
  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-destructive">Could not load posts: {error.message}</p>
        <button type="button" onClick={() => refetch()} className="underline">
          Retry
        </button>
      </div>
    )
  }

  async function deleteSelected(posts: PostWithAuthor[]) {
    try {
      const { count } = await deleteMany.mutateAsync({
        where: { id: { in: posts.map(post => post.id) } },
      })
      const failed = posts.length - count
      return {
        deleted: count,
        failed,
        error: failed > 0 ? 'You can only delete your own posts' : undefined,
      }
    } catch (err) {
      return {
        deleted: 0,
        failed: posts.length,
        error: err instanceof Error ? err.message : 'Failed to delete posts',
      }
    }
  }

  return (
    <DataTable
      columns={POST_COLUMNS}
      data={data}
      getRowId={post => post.id}
      searchPlaceholder="Search..."
      createLabel="New post"
      editLabel="Edit post"
      onBulkDelete={deleteSelected}
      exportFileName="posts"
      getExportRow={post => ({
        Title: post.title,
        Content: post.content ?? '',
        Author: post.author.name ?? 'Unknown',
        Status: post.published ? 'Published' : 'Draft',
        Created: new Date(post.createdAt).toISOString(),
      })}
      formMode="dialog"
      renderForm={({ row, close }) => (
        <PostForm
          key={row?.id ?? 'new'}
          post={
            row && {
              id: row.id,
              title: row.title,
              content: row.content ?? '',
              published: row.published,
            }
          }
          onDone={close}
        />
      )}
    />
  )
}
